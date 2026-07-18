import { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import type { StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { CLUBS } from '../data/clubs'
import type { Club } from '../types'

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron'
const SOURCE_ID = 'clubs'

// Used when the basemap style can't be fetched (offline / blocked network):
// clusters and pins still work, just over a plain ocean background.
const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  name: 'offline-fallback',
  sources: {},
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#b3cfe0' } },
  ],
}

interface MapViewProps {
  onSelectClub: (club: Club) => void
}

function clubsToGeoJSON(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: CLUBS.map((club) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: club.coordinates },
      properties: { id: club.id },
    })),
  }
}

/** Pick black or white text for readability against the pin's primary color. */
function textColorFor(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b
  return luminance > 150 ? '#1a1a1a' : '#ffffff'
}

function createPinElement(club: Club, onClick: () => void): HTMLElement {
  const el = document.createElement('div')
  el.className = 'club-pin'
  const [primary, secondary] = club.colors
  const badge = document.createElement('div')
  badge.className = 'club-pin-badge'
  badge.style.background = primary
  badge.style.borderColor = secondary
  badge.style.color = textColorFor(primary)
  badge.textContent = club.initials
  const tail = document.createElement('div')
  tail.className = 'club-pin-tail'
  tail.style.borderTopColor = secondary
  el.appendChild(badge)
  el.appendChild(tail)
  el.title = club.name
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    onClick()
  })
  return el
}

function createClusterElement(count: number, onClick: () => void): HTMLElement {
  const el = document.createElement('div')
  el.className = 'cluster-badge'
  if (count >= 10) el.classList.add('cluster-badge-lg')
  el.textContent = String(count)
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    onClick()
  })
  return el
}

export default function MapView({ onSelectClub }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onSelectRef = useRef(onSelectClub)
  onSelectRef.current = onSelectClub

  useEffect(() => {
    if (!containerRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: MAP_STYLE,
      center: [10, 25],
      zoom: 1.6,
      attributionControl: { compact: true },
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }))
    if (import.meta.env.DEV) {
      ;(window as unknown as Record<string, unknown>).__map = map
    }

    // If the style URL can't be fetched, swap to the inline fallback once.
    let styleLoaded = false
    let fallbackApplied = false
    map.on('styledata', () => {
      styleLoaded = true
    })
    map.on('error', (e) => {
      if (!styleLoaded && !fallbackApplied) {
        fallbackApplied = true
        console.warn('Basemap style unavailable, using offline fallback:', e.error)
        map.setStyle(FALLBACK_STYLE)
      }
    })

    // Idempotent: runs whenever a style finishes loading (including the
    // fallback swap, where the once-only 'load' event can never fire).
    const ensureSource = () => {
      if (!map.isStyleLoaded() || map.getSource(SOURCE_ID)) return
      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: clubsToGeoJSON(),
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 60,
      })
      // A source with no layer never loads its tiles, which leaves
      // querySourceFeatures empty — anchor it with an invisible layer.
      map.addLayer({
        id: `${SOURCE_ID}-anchor`,
        type: 'circle',
        source: SOURCE_ID,
        paint: { 'circle-radius': 6, 'circle-opacity': 0 },
      })
    }
    map.on('styledata', ensureSource)

    // Both clusters and individual clubs render as DOM markers, synced
    // against whatever the clustered GeoJSON source currently exposes.
    // DOM markers let pins carry club colors (later: crests) and keep the
    // app free of external font/glyph dependencies.
    const markers: Record<string, maplibregl.Marker> = {}
    const updateMarkers = () => {
      if (!map.getSource(SOURCE_ID) || !map.isSourceLoaded(SOURCE_ID)) return
      const visible = new Set<string>()

      for (const feature of map.querySourceFeatures(SOURCE_ID)) {
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number]

        if (feature.properties.cluster) {
          const clusterId = feature.properties.cluster_id as number
          const key = `cluster-${clusterId}`
          visible.add(key)
          if (!markers[key]) {
            const el = createClusterElement(feature.properties.point_count, async () => {
              const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource
              const zoom = await source.getClusterExpansionZoom(clusterId)
              map.easeTo({ center: coords, zoom: zoom + 0.5 })
            })
            markers[key] = new maplibregl.Marker({ element: el })
              .setLngLat(coords)
              .addTo(map)
          }
        } else {
          const id = feature.properties.id as string
          visible.add(id)
          if (!markers[id]) {
            const club = CLUBS.find((c) => c.id === id)
            if (!club) continue
            const el = createPinElement(club, () => onSelectRef.current(club))
            markers[id] = new maplibregl.Marker({ element: el, anchor: 'bottom' })
              .setLngLat(club.coordinates)
              .addTo(map)
          }
        }
      }

      for (const key of Object.keys(markers)) {
        if (!visible.has(key)) {
          markers[key].remove()
          delete markers[key]
        }
      }
    }
    map.on('render', updateMarkers)

    return () => {
      map.remove()
    }
  }, [])

  return <div ref={containerRef} className="map-container" />
}
