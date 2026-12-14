import React from 'react';
import { useNavigate } from 'react-router-dom';

// Album cover card. Clicking it opens /album/:albumId
export default function AlbumCard({ album }) {
  const navigate = useNavigate();
  const typeLabel = album.type.charAt(0).toUpperCase() + album.type.slice(1);

  return (
    <div
      className="transition-all"
      style={cardStyle}
      onClick={() => navigate(`/album/${album.id}`)}
    >
      <img src={album.coverUrl} alt={album.name} style={imageStyle} />
      <div style={nameStyle}>{album.name}</div>
      <div style={labelStyle}>
        {album.year}{album.year ? ' • ' : ''}{typeLabel}
      </div>
    </div>
  );
}

// Styling
const cardStyle = {
  backgroundColor: 'rgba(244, 163, 64, 0.08)',
  borderRadius: '16px',
  padding: '16px',
  cursor: 'pointer',
  border: '1px solid rgba(244, 163, 64, 0.05)',
  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  overflow: 'hidden',
};

const imageStyle = {
  width: '100%',
  aspectRatio: '1 / 1',
  objectFit: 'cover',
  borderRadius: '12px',
  boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
  marginBottom: '14px',
};

const nameStyle = {
  fontSize: '0.92rem',
  fontWeight: '700',
  color: '#fff',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const labelStyle = {
  fontSize: '0.78rem',
  color: '#9FB3CE',
  marginTop: '4px',
};
