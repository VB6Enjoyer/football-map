import { useState } from 'react'
import MapView from './components/MapView'
import ClubModal from './components/ClubModal'
import { CLUBS } from './data/clubs'
import type { Club } from './types'

export default function App() {
  const [selectedClub, setSelectedClub] = useState<Club | null>(null)

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚽ Football World Map</h1>
        <p>
          {CLUBS.length} clubs · zoom in to reveal pins, click a pin for club info
        </p>
      </header>
      <MapView onSelectClub={setSelectedClub} />
      {selectedClub && (
        <ClubModal club={selectedClub} onClose={() => setSelectedClub(null)} />
      )}
    </div>
  )
}
