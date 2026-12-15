import React, { useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { searchTracks } from '../services/spotify';
import ConfirmModal from './ConfirmModal';

export default function AdminPanel() {
  const { songs, addSong, deleteSong } = useCatalog();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Punjabi');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null); // song waiting for delete confirmation

  // Search Spotify (with simple validation)
  const handleSearch = async (e) => {
    e.preventDefault();
    const text = query.trim();

    if (text.length < 2) {
      setFormError('Type at least 2 characters to search.');
      return;
    }

    setFormError('');
    setLoading(true);
    try {
      setResults(await searchTracks(text));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (track) => {
    if (songs.some((s) => s.id === track.id)) {
      showToast(`"${track.title}" is already in the catalog.`, 'error');
      return;
    }
    addSong({ ...track, genre });
    showToast(`Added "${track.title}" to Brotify!`);
  };

  const confirmDelete = () => {
    deleteSong(pendingDelete.id);
    showToast(`Removed "${pendingDelete.title}" from the catalog.`);
    setPendingDelete(null);
  };

  return (
    <div style={containerStyle} className="animate-fade-in page-container">
      <div style={headerSectionStyle}>
        <h1 style={titleStyle}>Admin Console</h1>
        <p style={subtitleStyle}>Pick Spotify tracks and choose which ones Brotify recommends.</p>
      </div>

      <div className="admin-grid" style={contentGridStyle}>

        <div className="admin-form-section" style={formSectionStyle}>
          <div style={formHeaderStyle}>
            <h2 style={sectionTitleStyle}>Add Track from Spotify</h2>
          </div>

          <form onSubmit={handleSearch} style={formStyle}>
            <div style={inputGroupStyle}>
              <label style={labelStyle}>Search Spotify</label>
              <input
                type="text"
                placeholder="e.g. Brown Munde"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={inputGroupStyle}>
              <label style={labelStyle}>Genre label</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                style={selectStyle}
              >
                <option value="Punjabi">Punjabi</option>
                <option value="Hip Hop">Hip Hop</option>
                <option value="Lofi">Lofi</option>
                <option value="Sad Song">Sad Song</option>
                <option value="Pop">Pop</option>
                <option value="Rock">Rock</option>
              </select>
            </div>

            {formError && <div style={fieldErrorStyle}>{formError}</div>}

            <button type="submit" style={submitBtnStyle} className="transition-all">
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {results.length > 0 && (
            <div style={resultsListStyle}>
              {results.map((track) => {
                const alreadyAdded = songs.some((s) => s.id === track.id);
                return (
                  <div key={track.id} style={resultRowStyle}>
                    <div style={resultInfoStyle}>
                      <img src={track.coverUrl} alt={track.title} style={trackThumbStyle} />
                      <div className="admin-track-text" style={trackTextWrapperStyle}>
                        <div style={resultTextStyle(trackNameStyle)}>{track.title}</div>
                        <div style={resultTextStyle(trackArtistStyle)}>{track.artist}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      style={demoBtnStyle}
                      disabled={alreadyAdded}
                      onClick={() => handleAdd(track)}
                    >
                      {alreadyAdded ? 'Added' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="admin-list-section" style={listSectionStyle}>
          <h2 style={sectionTitleStyle}>Catalog Library ({songs.length} songs)</h2>

          {songs.length === 0 ? (
            <p style={emptyTextStyle}>No songs yet. Search Spotify and add some tracks.</p>
          ) : (
            <div style={tableWrapperStyle}>
              <table className="admin-table" style={tableStyle}>
                <thead>
                  <tr style={tableHeadStyle}>
                    <th style={thStyle}>Track</th>
                    <th style={thStyle}>Genre</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {songs.map((song) => (
                    <tr key={song.id} style={trStyle}>
                      <td style={tdStyle}>
                        <div style={trackCellInfoStyle}>
                          <img src={song.coverUrl} alt={song.title} style={trackThumbStyle} />
                          <div className="admin-track-text" style={trackTextWrapperStyle}>
                            <div className="admin-track-name" style={trackNameStyle}>{song.title}</div>
                            <div className="admin-track-artist" style={trackArtistStyle}>{song.artist}</div>
                          </div>
                        </div>
                      </td>
                      <td style={tdStyle}>
                        <span style={genreBadgeStyle}>{song.genre}</span>
                      </td>
                      <td style={tdStyle}>
                        <button
                          style={deleteBtnStyle}
                          onClick={() => setPendingDelete(song)}
                          title="Remove track"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {pendingDelete && (
        <ConfirmModal
          title="Remove this track?"
          message={`"${pendingDelete.title}" will be removed from the Brotify catalog.`}
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

// Styling
const containerStyle = {
  flex: 1,
  overflowY: 'auto',
  height: '100%',
  padding: '24px 24px 100px 24px',
};

const headerSectionStyle = {
  marginBottom: '24px',
};

const titleStyle = {
  fontSize: 'clamp(1.5rem, 5vw, 2rem)',
  fontWeight: '800',
  letterSpacing: '-0.5px',
};

const subtitleStyle = {
  color: '#9FB3CE',
  marginTop: '8px',
};

const contentGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 380px) minmax(0, 1fr)',
  gap: '32px',
  alignItems: 'start',
};

const formSectionStyle = {
  backgroundColor: '#16294A',
  borderRadius: '16px',
  padding: '24px',
};

const formHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '16px',
  gap: '8px',
};

const sectionTitleStyle = {
  fontSize: '1.2rem',
  fontWeight: '800',
  color: '#fff',
};

const demoBtnStyle = {
  backgroundColor: 'transparent',
  color: '#F4A340',
  border: '1px solid #F4A340',
  padding: '6px 10px',
  borderRadius: '14px',
  fontSize: '0.72rem',
  fontWeight: '700',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '14px',
};

const inputGroupStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  textAlign: 'left',
};

const labelStyle = {
  fontSize: '0.72rem',
  fontWeight: '700',
  color: '#9FB3CE',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const inputStyle = {
  backgroundColor: '#16294A',
  border: '1px solid transparent',
  borderRadius: '10px',
  color: '#fff',
  padding: '10px 12px',
  fontSize: '0.85rem',
  outline: 'none',
  fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
};

const selectStyle = {
  ...inputStyle,
  cursor: 'pointer',
};

const submitBtnStyle = {
  backgroundColor: '#F4A340',
  color: '#000',
  border: 'none',
  padding: '12px',
  borderRadius: '20px',
  fontSize: '0.85rem',
  fontWeight: '700',
  cursor: 'pointer',
  marginTop: '6px',
};

const listSectionStyle = {
  backgroundColor: '#16294A',
  borderRadius: '16px',
  padding: '24px',
};

const tableWrapperStyle = {
  overflowX: 'auto',
  marginTop: '16px',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
};

const tableHeadStyle = {
  borderBottom: '1px solid #2A4166',
};

const thStyle = {
  textAlign: 'left',
  padding: '8px 12px',
  fontSize: '0.72rem',
  fontWeight: '700',
  color: '#9FB3CE',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const trStyle = {
  borderBottom: '1px solid #2A4166',
};

const tdStyle = {
  padding: '10px 12px',
  fontSize: '0.85rem',
  color: '#fff',
};

const trackCellInfoStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
};

const trackThumbStyle = {
  width: '36px',
  height: '36px',
  borderRadius: '10px',
  objectFit: 'cover',
  flexShrink: 0,
};

const trackTextWrapperStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const trackNameStyle = {
  fontWeight: '600',
  fontSize: '0.85rem',
};

const trackArtistStyle = {
  fontSize: '0.75rem',
  color: '#9FB3CE',
};

const genreBadgeStyle = {
  fontSize: '0.7rem',
  fontWeight: '700',
  color: '#9FB3CE',
  backgroundColor: '#282828',
  padding: '4px 8px',
  borderRadius: '12px',
  textTransform: 'capitalize',
};

const deleteBtnStyle = {
  backgroundColor: 'transparent',
  color: '#ff4d4d',
  border: '1px solid #ff4d4d',
  padding: '4px 10px',
  borderRadius: '12px',
  fontSize: '0.72rem',
  fontWeight: '700',
  cursor: 'pointer',
};

const fieldErrorStyle = {
  color: '#ff9999',
  fontSize: '0.78rem',
  fontWeight: '600',
  textAlign: 'left',
};

const resultsListStyle = {
  marginTop: '20px',
  display: 'flex',
  flexDirection: 'column',
};

const resultRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  padding: '8px 0',
  borderBottom: '1px solid #2A4166',
};

const resultInfoStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  overflow: 'hidden',
  flex: 1,
};

const resultTextStyle = (base) => ({
  ...base,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const emptyTextStyle = {
  color: '#9FB3CE',
  fontSize: '0.9rem',
  padding: '32px 0',
  textAlign: 'center',
};
