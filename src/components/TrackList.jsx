import React from 'react';
import heartFilledIcon from '../assets/icons/heart-filled.svg';
import heartOutlineIcon from '../assets/icons/heart-outline.svg';
import { usePlayer } from '../context/PlayerContext';
import { useLikes } from '../context/LikesContext';
import AddToPlaylistButton from './AddToPlaylistButton';

// A reusable table of songs. Used by Search, the Artist page and the Album page.
export default function TrackList({ songs }) {
  const { playSong, currentSong } = usePlayer();
  const { isLiked, toggleLikeSong } = useLikes();

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={resultsTableStyle}>
      <div style={tableHeaderRowStyle}>
        <div style={colNumStyle}>#</div>
        <div style={colTitleStyle}>Title</div>
        <div style={colActionsStyle}></div>
        <div style={colTimeStyle}>Duration</div>
      </div>

      {songs.map((song, idx) => {
        const isCurrent = currentSong && currentSong.id === song.id;
        const liked = isLiked(song.id);
        return (
          <div
            key={song.id}
            className="transition-all"
            style={trackRowStyle(isCurrent)}
            onClick={() => playSong(song, songs)}
          >
            <div style={colNumStyle}>
              <span style={rowNumStyle}>{idx + 1}</span>
            </div>

            <div style={colTitleStyle}>
              <img src={song.coverUrl} alt={song.title} style={trackCoverStyle} />
              <div style={trackMetaStyle}>
                <div style={trackNameStyle(isCurrent)}>{song.title}</div>
                <div style={trackArtistStyle}>{song.artist}</div>
              </div>
            </div>

            <div style={colActionsStyle} onClick={(e) => e.stopPropagation()}>
              <button
                style={actionBtnStyle}
                onClick={() => toggleLikeSong(song)}
                title={liked ? 'Unlike' : 'Like'}
              >
                <img
                  src={liked ? heartFilledIcon : heartOutlineIcon}
                  alt={liked ? 'Unlike' : 'Like'}
                  width="16"
                  height="16"
                />
              </button>
              <AddToPlaylistButton song={song} size={16} />
            </div>

            <div style={colTimeStyle}>{formatDuration(song.duration)}</div>
          </div>
        );
      })}
    </div>
  );
}

// Styling
const resultsTableStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const tableHeaderRowStyle = {
  display: 'flex',
  alignItems: 'center',
  padding: '8px 16px',
  borderBottom: '1px solid #2A4166',
  color: '#9FB3CE',
  fontSize: '0.78rem',
  fontWeight: '700',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '12px',
};

const trackRowStyle = (isCurrent) => ({
  display: 'flex',
  alignItems: 'center',
  height: '56px',
  padding: '0 16px',
  borderRadius: '10px',
  cursor: 'pointer',
  backgroundColor: isCurrent ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
});

const colNumStyle = {
  width: '40px',
  color: '#9FB3CE',
  fontSize: '0.9rem',
  display: 'flex',
  alignItems: 'center',
};

const rowNumStyle = {
  color: 'inherit',
};

const colTitleStyle = {
  flex: 2,
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  overflow: 'hidden',
};

const trackCoverStyle = {
  width: '40px',
  height: '40px',
  borderRadius: '10px',
  objectFit: 'cover',
  flexShrink: 0,
};

const trackMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const trackNameStyle = (isCurrent) => ({
  fontSize: '0.88rem',
  fontWeight: '600',
  color: isCurrent ? '#F4A340' : '#fff',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const trackArtistStyle = {
  fontSize: '0.78rem',
  color: '#9FB3CE',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  marginTop: '2px',
};

const colActionsStyle = {
  width: '90px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const actionBtnStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '6px',
};

const colTimeStyle = {
  width: '80px',
  textAlign: 'right',
  color: '#9FB3CE',
  fontSize: '0.85rem',
};
