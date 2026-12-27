import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import type { LibrarySettings } from '../types';

interface SettingsModalProps {
  settings: LibrarySettings;
  onSaveSettings: (next: LibrarySettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetSample: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onResetSample,
  onClose,
}: SettingsModalProps) {
  const [libraryTitle, setLibraryTitle] = useState(settings.libraryTitle);
  const [librarySubtitle, setLibrarySubtitle] = useState(settings.librarySubtitle);
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const importRef = useRef<HTMLInputElement | null>(null);

  const handleSave = () => {
    onSaveSettings({
      ...settings,
      libraryTitle: libraryTitle.trim() || 'Shahla Mémoire',
      librarySubtitle: librarySubtitle.trim() || 'A Private Heirloom Library',
      ownerName: ownerName.trim() || 'Private Collection',
      soundEnabled,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <div>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--accent-gold)' }}>
              Library Atelier
            </div>
            <h2>Personalize & Backup</h2>
          </div>
          <button type="button" className="icon-btn circle" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </header>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-field">
            <label>Library Name</label>
            <input value={libraryTitle} onChange={(e) => setLibraryTitle(e.target.value)} placeholder="Shahla Mémoire" />
          </div>
          <div className="form-field">
            <label>Tagline</label>
            <input value={librarySubtitle} onChange={(e) => setLibrarySubtitle(e.target.value)} placeholder="A Private Heirloom Library" />
          </div>
          <div className="form-field">
            <label>Owner / Family Name</label>
            <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Shahla & Family" />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.88rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#ad8a56' }}
            />
            <span>Play subtle paper-turning rustle sound when flipping pages</span>
          </label>

          <div
            style={{
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            <div style={{ fontSize: '0.66rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--ink-muted)' }}>
              Archive Backup
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
              All your magazines and photos are safely stored in this browser. Download a backup file anytime to move or preserve your collection.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.35rem' }}>
              <button type="button" className="btn-secondary-editorial" onClick={onExportBackup}>
                <Download size={14} />
                <span>Export Backup</span>
              </button>
              <button type="button" className="btn-secondary-editorial" onClick={() => importRef.current?.click()}>
                <Upload size={14} />
                <span>Import Backup</span>
              </button>
              <button type="button" className="btn-secondary-editorial" onClick={onResetSample} style={{ opacity: 0.78 }}>
                <RotateCcw size={14} />
                <span>Restore Samples</span>
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.7rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            <button type="button" className="btn-secondary-editorial" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn-primary-editorial" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
