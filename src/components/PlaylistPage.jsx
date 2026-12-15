import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext';
import { useLikes } from '../context/LikesContext';
import { usePlaylists } from '../context/PlaylistsContext';
import ConfirmModal from './ConfirmModal';
import PlaylistFormModal from './PlaylistFormModal';
import AddToPlaylistButton from './AddToPlaylistButton';
import playIcon from '../assets/icons/play.svg';
import pauseIcon from '../assets/icons/pause.svg';
import heartFilledIcon from '../assets/icons/heart-filled.svg';
import heartOutlineIcon from '../assets/icons/heart-outline.svg';
import musicNoteIcon from '../assets/icons/music-note.svg';
import trashIcon from '../assets/icons/trash.svg';
import editIcon from '../assets/icons/edit.svg';

export default function PlaylistPage() {
  const { playlistId } = useParams();
  const navigate = useNavigate();
  const { getPlaylist, updatePlaylist, deletePlaylist, removeSongFromPlaylist } = usePlaylists();
  const { playSong, currentSong, isPlaying } = usePlayer();
  const { isLiked, toggleLikeSong } = useLikes();

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const playlist = getPlaylist(playlistId);

  if (!playlist) {
    return (
      <div style={containerStyle} className="page-container">
        <div style={emptyTextStyle}>
          This playlist does not exist.
          <div style={{ marginTop: '12px' }}>
            <Link to="/" style={linkStyle}>Go home</Link>
          </div>
        </div>
      </div>
    );
  }

  const songs = playlist.songs;
  const totalSeconds = songs.reduce((sum, s) => sum + (s.duration || 0), 0);
  const playingFromHere = currentSong && songs.some((s) => s.id === currentSong.id);

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatTotal = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return h > 0 ? `${h} hr ${m} min` : `${m} min`;
  };

  const handlePlayAll = () => {
    if (songs.length === 0) return;
    // if a song from this playlist is already loaded, just toggle play / pause
    playSong(playingFromHere ? currentSong : songs[0], songs);
  };

  return (
    <div style={containerStyle} className="animate-fade-in page-container">
      <div className="hero-header" style={heroHeaderStyle}>
        <div style={heroCoverStyle}>
          {songs.length >= 4 ? (
            <div style={mosaicStyle}>
              {songs.slice(0, 4).map((s) => (
                <img key={s.id} src={s.coverUrl} alt="" style={mosaicImgStyle} />
              ))}
            </div>
          ) : songs.length > 0 ? (
            <img src={songs[0].coverUrl} alt="" style={fullImgStyle} />
          ) : (
            <img src={musicNoteIcon} alt="" width="64" height="64" />
          )}
        </div>

        <div className="hero-meta" style={heroMetaStyle}>
          <div style={typeLabelStyle}>Playlist</div>
          <h1 style={metaTitleStyle}>{playlist.name}</h1>
          {playlist.description && <div style={descStyle}>{playlist.description}</div>}
          <div style={metaStatsStyle}>
            <span style={{ fontWeight: '700' }}>You</span>
            <span style={bulletStyle}>•</span>
            <span>{songs.length} songs</span>
            {songs.length > 0 && (
              <>
                <span style={bulletStyle}>•</span>
                <span>{formatTotal(totalSeconds)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="playlist-actions" style={actionsRowStyle}>
        <button
          style={bigPlayBtnStyle(songs.length > 0)}
          onClick={handlePlayAll}
          disabled={songs.length === 0}
          title={playingFromHere && isPlaying ? 'Pause' : 'Play'}
        >
          <img
            src={playingFromHere && isPlaying ? pauseIcon : playIcon}
            alt="Play"
            width="24"
            height="24"
            style={playingFromHere && isPlaying ? undefined : { marginLeft: '3px' }}
          />
        </button>
        <button style={iconBtnStyle} onClick={() => setEditing(true)} title="Edit details">
          <img src={editIcon} alt="Edit details" width="22" height="22" />
        </button>
        <button style={iconBtnStyle} onClick={() => setConfirmDelete(true)} title="Delete playlist">
          <img src={trashIcon} alt="Delete playlist" width="22" height="22" />
        </button>
      </div>

      {songs.length > 0 ? (
        <div style={resultsTableStyle}>
          <div className="track-head" style={tableHeaderRowStyle}>
            <div className="col-num" style={colNumStyle}>#</div>
            <div style={colTitleStyle}>Title</div>
            <div className="col-actions" style={colActionsStyle}></div>
            <div className="col-time" style={colTimeStyle}>Duration</div>
          </div>

          {songs.map((song, idx) => {
            const isCurrent = currentSong && currentSong.id === song.id;
            const liked = isLiked(song.id);
            return (
              <div
                key={song.id}
                className="transition-all track-row"
                style={trackRowStyle(isCurrent)}
                onClick={() => playSong(song, songs)}
              >
                <div className="col-num" style={colNumStyle}>{idx + 1}</div>

                <div style={colTitleStyle}>
                  <img src={song.coverUrl} alt={song.title} style={trackCoverStyle} />
                  <div style={trackMetaStyle}>
                    <div style={trackNameStyle(isCurrent)}>{song.title}</div>
                    <div style={trackArtistStyle}>{song.artist}</div>
                  </div>
                </div>

                <div className="col-actions" style={colActionsStyle} onClick={(e) => e.stopPropagation()}>
                  <button style={actionBtnStyle} onClick={() => toggleLikeSong(song)} title={liked ? 'Unlike' : 'Like'}>
                    <img src={liked ? heartFilledIcon : heartOutlineIcon} alt="Like" width="16" height="16" />
                  </button>
                  <AddToPlaylistButton song={song} size={16} />
                  <button
                    style={actionBtnStyle}
                    onClick={() => removeSongFromPlaylist(playlist.id, song.id)}
                    title="Remove from this playlist"
                  >
                    <img src={trashIcon} alt="Remove" width="16" height="16" />
                  </button>
                </div>

                <div className="col-time" style={colTimeStyle}>{formatDuration(song.duration)}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={emptyTextStyle}>
          This playlist is empty.
          <div style={{ marginTop: '8px', fontSize: '0.88rem' }}>
            Find songs in <Link to="/search" style={linkStyle}>Search</Link> or on the Home page and use the
            "Add to playlist" button.
          </div>
        </div>
      )}

      {editing && (
        <PlaylistFormModal
          initial={playlist}
          title="Edit details"
          submitLabel="Save"
          onClose={() => setEditing(false)}
          onSubmit={(name, description) => {
            updatePlaylist(playlist.id, { name, description });
            setEditing(false);
          }}
        />
      )}

      {confirmDelete && (
        <ConfirmModal
          title="Delete playlist?"
          message={`"${playlist.name}" will be removed from your library. Your liked songs are not affected.`}
          confirmLabel="Delete"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deletePlaylist(playlist.id);
            setConfirmDelete(false);
            navigate('/');
          }}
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
  padding: '0 24px 100px 24px',
};

const heroHeaderStyle = {
  display: 'flex',
  alignItems: 'flex-end',
  gap: '24px',
  paddingTop: '40px',
  paddingBottom: '24px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
};

const heroCoverStyle = {
  width: '192px',
  height: '192px',
  borderRadius: '16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#0F1E36',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  flexShrink: 0,
  overflow: 'hidden',
};

const mosaicStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  width: '100%',
  height: '100%',
};

const mosaicImgStyle = { width: '100%', height: '100%', objectFit: 'cover' };
const fullImgStyle = { width: '100%', height: '100%', objectFit: 'cover' };

const heroMetaStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  minWidth: 0,
};

const typeLabelStyle = {
  fontSize: '0.78rem',
  fontWeight: '700',
  color: '#9FB3CE',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const metaTitleStyle = {
  fontSize: 'clamp(2rem, 8vw, 3rem)',
  fontWeight: '900',
  color: '#fff',
  letterSpacing: '-1px',
  lineHeight: '1.1',
  wordBreak: 'break-word',
};

const descStyle = {
  fontSize: '0.9rem',
  color: '#9FB3CE',
  wordBreak: 'break-word',
};

const metaStatsStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '0.85rem',
  color: '#9FB3CE',
  marginTop: '4px',
};

const bulletStyle = { fontSize: '0.6rem' };

const actionsRowStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
  padding: '20px 0 8px 0',
};

const bigPlayBtnStyle = (enabled) => ({
  width: '56px',
  height: '56px',
  borderRadius: '50%',
  backgroundColor: '#F4A340',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: enabled ? 'pointer' : 'not-allowed',
  opacity: enabled ? 1 : 0.4,
});

const iconBtnStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  padding: '8px',
};

const linkStyle = { color: '#F4A340', fontWeight: '700', textDecoration: 'none' };

const resultsTableStyle = { display: 'flex', flexDirection: 'column' };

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

const colTitleStyle = {
  flex: 2,
  minWidth: 0,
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

const trackMetaStyle = { display: 'flex', flexDirection: 'column', overflow: 'hidden' };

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
  width: '140px',
  flexShrink: 0,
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

const emptyTextStyle = {
  padding: '60px 0',
  color: '#9FB3CE',
  fontSize: '1rem',
  fontWeight: '500',
  textAlign: 'center',
};
