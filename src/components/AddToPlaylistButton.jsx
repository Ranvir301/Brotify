import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePlaylists } from '../context/PlaylistsContext';
import PlaylistFormModal from './PlaylistFormModal';
import playlistAddIcon from '../assets/icons/playlist-add.svg';
import musicNoteIcon from '../assets/icons/music-note.svg';

// A small button that opens a picker so a song can be added to any playlist.
// Drop it next to the heart button: <AddToPlaylistButton song={song} size={18} />
export default function AddToPlaylistButton({ song, size = 16 }) {
  const { playlists, addSongToPlaylist, createPlaylist } = usePlaylists();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    setCreating(false);
  };

  const handlePick = (playlist) => {
    addSongToPlaylist(playlist.id, song);
    close();
  };

  return (
    <>
      <button
        style={buttonStyle}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        title="Add to playlist"
      >
        <img src={playlistAddIcon} alt="Add to playlist" width={size} height={size} />
      </button>

      {open && !creating && createPortal(
        <div style={overlayStyle} onClick={(e) => { e.stopPropagation(); close(); }}>
          <div style={modalStyle} className="animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <h3 style={titleStyle}>Add to playlist</h3>
            <div style={songLineStyle}>{song.title} · {song.artist}</div>

            <button style={newBtnStyle} onClick={() => setCreating(true)}>
              + New playlist
            </button>

            <div style={listStyle}>
              {playlists.length === 0 && (
                <div style={emptyStyle}>You have no playlists yet.</div>
              )}
              {playlists.map((p) => {
                const already = p.songs.some((s) => s.id === song.id);
                return (
                  <button
                    key={p.id}
                    className="transition-all"
                    style={rowStyle(already)}
                    onClick={() => handlePick(p)}
                    disabled={already}
                  >
                    {p.songs[0] ? (
                      <img src={p.songs[0].coverUrl} alt="" style={thumbStyle} />
                    ) : (
                      <div style={{ ...thumbStyle, ...thumbEmptyStyle }}>
                        <img src={musicNoteIcon} alt="" width="18" height="18" />
                      </div>
                    )}
                    <div style={rowInfoStyle}>
                      <div style={rowNameStyle}>{p.name}</div>
                      <div style={rowSubStyle}>{already ? 'Already added' : `${p.songs.length} songs`}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={footerStyle}>
              <button style={closeBtnStyle} onClick={close}>Close</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {open && creating && createPortal(
        <PlaylistFormModal
          onClose={close}
          onSubmit={(name, description) => {
            createPlaylist(name, description, song);
            close();
          }}
        />,
        document.body
      )}
    </>
  );
}

// Styling
const buttonStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px',
};

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 900,
  cursor: 'default',
};

const modalStyle = {
  width: '380px',
  maxWidth: '90vw',
  maxHeight: '80vh',
  backgroundColor: '#16294A',
  border: '1px solid #2A4166',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
  display: 'flex',
  flexDirection: 'column',
};

const titleStyle = {
  fontSize: '1.2rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '4px',
};

const songLineStyle = {
  fontSize: '0.82rem',
  color: '#9FB3CE',
  marginBottom: '16px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const newBtnStyle = {
  backgroundColor: 'rgba(244, 163, 64, 0.15)',
  color: '#F4A340',
  border: 'none',
  borderRadius: '12px',
  padding: '12px',
  fontWeight: '800',
  cursor: 'pointer',
  marginBottom: '12px',
  fontFamily: 'inherit',
};

const listStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
  overflowY: 'auto',
  flex: 1,
  minHeight: 0,
};

const emptyStyle = {
  color: '#9FB3CE',
  fontSize: '0.85rem',
  textAlign: 'center',
  padding: '16px 0',
};

const rowStyle = (disabled) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '8px',
  borderRadius: '10px',
  background: 'none',
  border: 'none',
  textAlign: 'left',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.5 : 1,
  fontFamily: 'inherit',
});

const thumbStyle = {
  width: '40px',
  height: '40px',
  borderRadius: '8px',
  objectFit: 'cover',
  flexShrink: 0,
};

const thumbEmptyStyle = {
  backgroundColor: '#0F1E36',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const rowInfoStyle = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const rowNameStyle = {
  fontSize: '0.9rem',
  fontWeight: '600',
  color: '#fff',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const rowSubStyle = {
  fontSize: '0.76rem',
  color: '#9FB3CE',
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: '16px',
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#9FB3CE',
  fontWeight: '700',
  cursor: 'pointer',
  padding: '8px 16px',
  fontFamily: 'inherit',
};
