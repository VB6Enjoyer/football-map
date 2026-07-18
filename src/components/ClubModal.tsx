import { useEffect } from 'react'
import type { Club } from '../types'

interface ClubModalProps {
  club: Club
  onClose: () => void
}

export default function ClubModal({ club, onClose }: ClubModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const [primary, secondary] = club.colors

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={club.name}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-header"
          style={{ background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)` }}
        >
          <div className="modal-badge" style={{ borderColor: secondary, background: primary }}>
            {club.initials}
          </div>
          <div className="modal-title">
            <h2>{club.name}</h2>
            <span className="modal-league">{club.league}</span>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="modal-body">
          <dl className="modal-facts">
            <div>
              <dt>Location</dt>
              <dd>
                {club.city}, {club.country}
              </dd>
            </div>
            <div>
              <dt>Stadium</dt>
              <dd>{club.stadium}</dd>
            </div>
            <div>
              <dt>Capacity</dt>
              <dd>{club.capacity.toLocaleString()}</dd>
            </div>
            <div>
              <dt>Founded</dt>
              <dd>{club.founded}</dd>
            </div>
          </dl>
          <p className="modal-description">{club.description}</p>
        </div>
      </div>
    </div>
  )
}
