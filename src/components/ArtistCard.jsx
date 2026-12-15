import React from 'react';
import { useNavigate } from 'react-router-dom';

// Round artist card. Clicking it opens /artist/:artistId
export default function ArtistCard({ artist }) {
  const navigate = useNavigate();

  return (
    <div
      className="transition-all artist-card"
      style={cardStyle}
      onClick={() => navigate(`/artist/${artist.id}`)}
    >
      {artist.imageUrl ? (
        <img className="artist-card-avatar" src={artist.imageUrl} alt={artist.name} style={imageStyle} />
      ) : (
        <div className="artist-card-avatar" style={placeholderStyle}>{artist.name.charAt(0).toUpperCase()}</div>
      )}
      <div style={nameStyle}>{artist.name}</div>
      <div style={labelStyle}>Artist</div>
    </div>
  );
}

// Styling
const cardStyle = {
  backgroundColor: 'rgba(244, 163, 64, 0.08)',
  borderRadius: '16px',
  padding: '16px',
  width: '170px',
  flexShrink: 0,
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  border: '1px solid rgba(244, 163, 64, 0.05)',
  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
};

const imageStyle = {
  width: '120px',
  height: '120px',
  borderRadius: '50%',
  objectFit: 'cover',
  boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
  marginBottom: '14px',
};

const placeholderStyle = {
  width: '120px',
  height: '120px',
  borderRadius: '50%',
  backgroundColor: '#2A4166',
  color: '#F4A340',
  fontSize: '2.4rem',
  fontWeight: '800',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '14px',
};

const nameStyle = {
  fontSize: '0.92rem',
  fontWeight: '700',
  color: '#fff',
  maxWidth: '100%',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const labelStyle = {
  fontSize: '0.78rem',
  color: '#9FB3CE',
  marginTop: '4px',
};

  
  
