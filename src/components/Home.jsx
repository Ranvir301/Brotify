import React, { useEffect, useState } from 'react';
import SongCard from './SongCard';
import playIcon from '../assets/icons/play.svg';
import { useCatalog } from '../context/CatalogContext';
import { usePlayer } from '../context/PlayerContext';
import { searchTracks } from '../services/spotify';

const GENRE_TABS = ['Punjabi', 'Hip Hop', 'Lofi', 'Sad Song', 'Pop', 'Rock'];

export default function Home() {
  const { songs } = useCatalog(); // songs the admin picked
  const { playSong } = usePlayer();

  const [genre, setGenre] = useState(GENRE_TABS[0]);
  const [discoverSongs, setDiscoverSongs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // load songs from Spotify whenever the selected genre tab changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    searchTracks(`${genre} songs`)
      .then((tracks) => {
        if (!cancelled) setDiscoverSongs(tracks);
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
  }, [genre]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const quickQueue = songs.length > 0 ? songs : discoverSongs;
  const quickGridSongs = quickQueue.slice(0, 6);

  return (
    <div style={containerStyle} className="spotify-gradient animate-fade-in page-container">
      <div style={scrollContentStyle}>

        <h1 style={greetingStyle}>{getGreeting()}</h1>

        {quickGridSongs.length > 0 && (
          <div className="quick-grid" style={quickGridStyle}>
            {quickGridSongs.map((song) => (
              <div
                key={song.id}
                className="transition-all quick-card"
                style={quickCardStyle}
                onClick={() => playSong(song, quickQueue)}
              >
                <img src={song.coverUrl} alt={song.title} style={quickImageStyle} />
                <div style={quickTitleContainerStyle}>
                  <span style={quickTitleStyle}>{song.title}</span>
                  <span style={quickArtistStyle}>{song.artist}</span>
                </div>
                <button className="quick-play-btn transition-all" style={quickPlayBtnStyle}>
                  <img src={playIcon} alt="Play" width="16" height="16" />
                </button>
              </div>
            ))}
          </div>
        )}

        {songs.length > 0 && (
          <div style={sectionStyle}>
            <h2 style={sectionTitleStyle}>Recommended Songs</h2>
            <div style={carouselStyle}>
              {songs.map((song) => (
                <SongCard key={song.id} song={song} contextQueue={songs} />
              ))}
            </div>
          </div>
        )}

        <div style={sectionStyle}>
          <h2 style={sectionTitleStyle}>Discover on Spotify</h2>

          <div style={tabsRowStyle}>
            {GENRE_TABS.map((tab) => (
              <button
                key={tab}
                className="transition-all"
                style={tabBtnStyle(tab === genre)}
                onClick={() => setGenre(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {loading && <p style={statusTextStyle}>Loading songs...</p>}
          {error && <p style={{ ...statusTextStyle, color: '#ff9999' }}>{error}</p>}

          {!loading && !error && (
            <div style={carouselStyle}>
              {discoverSongs.map((song) => (
                <SongCard key={song.id} song={song} contextQueue={discoverSongs} />
              ))}
            </div>
          )}
        </div>

      </div>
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

const scrollContentStyle = {
  paddingTop: '20px',
};

const greetingStyle = {
  fontSize: 'clamp(1.5rem, 5vw, 2rem)',
  fontWeight: '800',
  marginBottom: '24px',
  color: '#fff',
  letterSpacing: '-0.5px',
};

const quickGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))',
  gap: '16px',
  marginBottom: '40px',
};

const quickCardStyle = {
  height: '64px',
  backgroundColor: 'rgba(244, 163, 64, 0.1)',
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  transition: 'background-color 0.2s',
};

const quickImageStyle = {
  width: '64px',
  height: '64px',
  objectFit: 'cover',
  flexShrink: 0,
};

const quickTitleContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  padding: '0 16px',
  overflow: 'hidden',
  flex: 1,
};

const quickTitleStyle = {
  fontSize: '0.88rem',
  fontWeight: '700',
  color: '#fff',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const quickArtistStyle = {
  fontSize: '0.75rem',
  color: '#9FB3CE',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  marginTop: '2px',
};

const quickPlayBtnStyle = {
  position: 'absolute',
  right: '16px',
  width: '40px',
  height: '40px',
  borderRadius: '50%',
  backgroundColor: '#F4A340',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  opacity: '0',
  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  transition: 'all 0.25s ease',
  transform: 'scale(0.8)',
};

const sectionStyle = {
  marginBottom: '40px',
};

const sectionTitleStyle = {
  fontSize: '1.4rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '16px',
  letterSpacing: '-0.3px',
};

const carouselStyle = {
  display: 'flex',
  gap: '20px',
  overflowX: 'auto',
  paddingBottom: '16px',
  scrollSnapType: 'x mandatory',
};

const tabsRowStyle = {
  display: 'flex',
  gap: '10px',
  flexWrap: 'wrap',
  marginBottom: '20px',
};

const tabBtnStyle = (isActive) => ({
  backgroundColor: isActive ? '#F4A340' : 'rgba(244, 163, 64, 0.1)',
  color: isActive ? '#000' : '#fff',
  border: 'none',
  padding: '8px 18px',
  borderRadius: '20px',
  fontSize: '0.82rem',
  fontWeight: '700',
  cursor: 'pointer',
});

const statusTextStyle = {
  color: '#9FB3CE',
  fontSize: '0.9rem',
  padding: '24px 0',
};
