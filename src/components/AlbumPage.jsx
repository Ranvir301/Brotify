import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TrackList from './TrackList';
import { getAlbum } from '../services/spotify';

// Opens at /album/:albumId (a dynamic route)
export default function AlbumPage() {
  const { albumId } = useParams();
  const navigate = useNavigate();

  const [album, setAlbum] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setAlbum(null);

    getAlbum(albumId)
      .then((result) => {
        if (cancelled) return;
        setAlbum(result.album);
        setTracks(result.tracks);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [albumId]);

  const typeLabel = album ? album.type.charAt(0).toUpperCase() + album.type.slice(1) : '';

  return (
    <div style={containerStyle} className="animate-fade-in">
      <button style={backBtnStyle} onClick={() => navigate(-1)}>← Back</button>

      {loading && <p style={statusTextStyle}>Loading album...</p>}
      {error && <p style={{ ...statusTextStyle, color: '#ff9999' }}>{error}</p>}

      {album && (
        <>
          <div style={heroHeaderStyle}>
            <img src={album.coverUrl} alt={album.name} style={heroCoverStyle} />
            <div style={heroMetaStyle}>
              <span style={heroLabelStyle}>{typeLabel}</span>
              <h1 style={metaTitleStyle}>{album.name}</h1>
              <div style={metaStatsStyle}>
                <span style={{ fontWeight: '700' }}>{album.artist}</span>
                {album.year && <span> • {album.year}</span>}
                <span> • {tracks.length} songs</span>
              </div>
            </div>
          </div>

          <div style={{ paddingTop: '20px' }}>
            {tracks.length > 0 ? (
              <TrackList songs={tracks} />
            ) : (
              <p style={statusTextStyle}>No songs found in this album.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Styling
const containerStyle = {
  flex: 1,
  overflowY: 'auto',
  height: '100%',
  padding: '16px 24px 100px 24px',
};

const backBtnStyle = {
  background: 'none',
  border: 'none',
  color: '#9FB3CE',
  fontSize: '0.85rem',
  fontWeight: '700',
  cursor: 'pointer',
  padding: '4px 0',
};

const heroHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-end',
  gap: '24px',
  paddingTop: '16px',
  paddingBottom: '24px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
};

const heroCoverStyle = {
  width: '192px',
  height: '192px',
  borderRadius: '16px',
  objectFit: 'cover',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  flexShrink: 0,
};

const heroMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const heroLabelStyle = {
  fontSize: '0.78rem',
  fontWeight: '700',
  color: '#9FB3CE',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const metaTitleStyle = {
  fontSize: '2.6rem',
  fontWeight: '900',
  color: '#fff',
  letterSpacing: '-1px',
  lineHeight: '1.1',
  wordBreak: 'break-word',
};

const metaStatsStyle = {
  fontSize: '0.85rem',
  color: '#9FB3CE',
};

const statusTextStyle = {
  color: '#9FB3CE',
  fontSize: '0.9rem',
  padding: '24px 0',
};
