import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import TrackList from './TrackList';
import AlbumCard from './AlbumCard';
import { useToast } from '../context/ToastContext';
import { dedupeSongs, getArtist, getArtistAlbums, getArtistSongs } from '../services/spotify';

// Opens at /artist/:artistId (a dynamic route)
export default function ArtistPage() {
  const { artistId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [artist, setArtist] = useState(null);
  const [tab, setTab] = useState('songs');
  const [songs, setSongs] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [albumsError, setAlbumsError] = useState('');
  const [albumsOffset, setAlbumsOffset] = useState(0);
  const [albumsHasMore, setAlbumsHasMore] = useState(false);
  const [loadingMoreAlbums, setLoadingMoreAlbums] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // load the artist, their songs and their albums whenever the URL id changes
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError('');
      setArtist(null);
      setSongs([]);
      setAlbums([]);
      setAlbumsError('');
      setTab('songs');

      try {
        const info = await getArtist(artistId);
        if (cancelled) return;
        setArtist(info);

        const [songResult, albumResult] = await Promise.all([
          getArtistSongs(info, 0),
          // if albums fail we still show the songs, but we keep the error to display it
          getArtistAlbums(artistId, 0).catch((err) => {
            if (!cancelled) setAlbumsError(err.message);
            return { albums: [], nextOffset: 0, hasMore: false };
          }),
        ]);
        if (cancelled) return;

        setSongs(songResult.songs);
        setNextOffset(songResult.nextOffset);
        setHasMore(songResult.hasMore);
        setAlbums(albumResult.albums);
        setAlbumsOffset(albumResult.nextOffset);
        setAlbumsHasMore(albumResult.hasMore);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [artistId]);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const result = await getArtistSongs(artist, nextOffset);
      setSongs((prev) => dedupeSongs([...prev, ...result.songs]));
      setNextOffset(result.nextOffset);
      setHasMore(result.hasMore);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLoadMoreAlbums = async () => {
    setLoadingMoreAlbums(true);
    try {
      const result = await getArtistAlbums(artistId, albumsOffset);
      setAlbums((prev) => [...prev, ...result.albums.filter((a) => !prev.some((p) => p.id === a.id))]);
      setAlbumsOffset(result.nextOffset);
      setAlbumsHasMore(result.hasMore);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoadingMoreAlbums(false);
    }
  };

  return (
    <div style={containerStyle} className="animate-fade-in page-container">
      <button style={backBtnStyle} onClick={() => navigate(-1)}>← Back</button>

      {loading && <p style={statusTextStyle}>Loading artist...</p>}
      {error && <p style={{ ...statusTextStyle, color: '#ff9999' }}>{error}</p>}

      {artist && (
        <>
          <div className="hero-header" style={heroHeaderStyle}>
            {artist.imageUrl ? (
              <img src={artist.imageUrl} alt={artist.name} style={heroImageStyle} />
            ) : (
              <div style={heroPlaceholderStyle}>{artist.name.charAt(0).toUpperCase()}</div>
            )}

            <div className="hero-meta" style={heroMetaStyle}>
              <span style={heroLabelStyle}>Artist</span>
              <h1 style={metaTitleStyle}>{artist.name}</h1>
              <div style={metaStatsStyle}>
                {artist.genres.length > 0 ? artist.genres.slice(0, 3).join(' • ') : 'Spotify artist'}
              </div>
            </div>
          </div>

          <div className="artist-tabs" style={tabsRowStyle}>
            <button className="transition-all" style={tabBtnStyle(tab === 'songs')} onClick={() => setTab('songs')}>
              Songs
            </button>
            <button className="transition-all" style={tabBtnStyle(tab === 'albums')} onClick={() => setTab('albums')}>
              Albums
            </button>
          </div>

          {tab === 'songs' && (
            <>
              {songs.length > 0 ? (
                <TrackList songs={songs} />
              ) : (
                !loading && <p style={statusTextStyle}>No songs found for this artist.</p>
              )}

              {hasMore && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <button style={loadMoreBtnStyle} onClick={handleLoadMore} disabled={loadingMore}>
                    {loadingMore ? 'Loading...' : 'Load more songs'}
                  </button>
                </div>
              )}
            </>
          )}

          {tab === 'albums' && (
            <>
              {albumsError && (
                <p style={{ ...statusTextStyle, color: '#ff9999' }}>
                  Could not load albums: {albumsError}
                </p>
              )}

              {albums.length > 0 && (
                <div className="cards-grid" style={albumsGridStyle}>
                  {albums.map((album) => (
                    <AlbumCard key={album.id} album={album} />
                  ))}
                </div>
              )}

              {albums.length === 0 && !albumsError && !loading && (
                <p style={statusTextStyle}>No albums found for this artist.</p>
              )}

              {albumsHasMore && (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <button style={loadMoreBtnStyle} onClick={handleLoadMoreAlbums} disabled={loadingMoreAlbums}>
                    {loadingMoreAlbums ? 'Loading...' : 'Load more albums'}
                  </button>
                </div>
              )}
            </>
          )}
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

const heroImageStyle = {
  width: '192px',
  height: '192px',
  borderRadius: '50%',
  objectFit: 'cover',
  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
  flexShrink: 0,
};

const heroPlaceholderStyle = {
  width: '192px',
  height: '192px',
  borderRadius: '50%',
  backgroundColor: '#2A4166',
  color: '#F4A340',
  fontSize: '4rem',
  fontWeight: '800',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const heroMetaStyle = {
  minWidth: 0,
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
  fontSize: 'clamp(2rem, 8vw, 3rem)',
  fontWeight: '900',
  color: '#fff',
  letterSpacing: '-1px',
  lineHeight: '1.1',
  wordBreak: 'break-word',
};

const metaStatsStyle = {
  fontSize: '0.85rem',
  color: '#9FB3CE',
  textTransform: 'capitalize',
};

const tabsRowStyle = {
  display: 'flex',
  gap: '10px',
  padding: '20px 0',
};

const tabBtnStyle = (isActive) => ({
  backgroundColor: isActive ? '#F4A340' : 'rgba(244, 163, 64, 0.1)',
  color: isActive ? '#000' : '#fff',
  border: 'none',
  padding: '8px 22px',
  borderRadius: '20px',
  fontSize: '0.82rem',
  fontWeight: '700',
  cursor: 'pointer',
});

const albumsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
  gap: '20px',
};

const loadMoreBtnStyle = {
  backgroundColor: 'transparent',
  color: '#F4A340',
  border: '1px solid #F4A340',
  padding: '10px 24px',
  borderRadius: '20px',
  fontSize: '0.85rem',
  fontWeight: '700',
  cursor: 'pointer',
};

const statusTextStyle = {
  color: '#9FB3CE',
  fontSize: '0.9rem',
  padding: '24px 0',
};
