import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { defaultCategories } from '../data/defaultSongs';
import useDebounce from '../hooks/useDebounce';
import { searchAll } from '../services/spotify';
import ArtistCard from './ArtistCard';
import TrackList from './TrackList';

export default function Search() {
  // the search text lives in the URL (/search?q=...), so Header and this page share it
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const debouncedQuery = useDebounce(searchQuery.trim(), 500);

  const [artists, setArtists] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!debouncedQuery) {
      setArtists([]);
      setTracks([]);
      setError('');
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    searchAll(debouncedQuery)
      .then((result) => {
        if (cancelled) return;
        setArtists(result.artists);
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
  }, [debouncedQuery]);

  const isTyping = searchQuery.trim() !== debouncedQuery;
  const hasResults = artists.length > 0 || tracks.length > 0;

  const handleCategoryClick = (categoryName) => {
    setSearchParams({ q: categoryName });
  };

  return (
    <div style={containerStyle} className="animate-fade-in">
      {searchQuery === '' ? (
        <div>
          <h2 style={sectionTitleStyle}>Browse all</h2>
          <div style={categoriesGridStyle}>
            {defaultCategories.map((cat) => (
              <div
                key={cat.id}
                className="transition-all"
                style={categoryCardStyle(cat.color)}
                onClick={() => handleCategoryClick(cat.name)}
              >
                <span style={categoryNameStyle}>{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2 style={sectionTitleStyle}>Top results for "{searchQuery}"</h2>

          {(loading || isTyping) && (
            <div style={noResultsStyle}>
              <p style={{ color: '#9FB3CE' }}>Searching...</p>
            </div>
          )}

          {error && !loading && (
            <div style={noResultsStyle}>
              <h3>Something went wrong</h3>
              <p style={{ color: '#ff9999', fontSize: '0.9rem', marginTop: '8px' }}>{error}</p>
            </div>
          )}

          {!loading && !isTyping && !error && hasResults && (
            <>
              {artists.length > 0 && (
                <div style={sectionBlockStyle}>
                  <h3 style={subTitleStyle}>Artists</h3>
                  <div style={artistsRowStyle}>
                    {artists.map((artist) => (
                      <ArtistCard key={artist.id} artist={artist} />
                    ))}
                  </div>
                </div>
              )}

              {tracks.length > 0 && (
                <div style={sectionBlockStyle}>
                  <h3 style={subTitleStyle}>Songs</h3>
                  <TrackList songs={tracks} />
                </div>
              )}
            </>
          )}

          {!loading && !isTyping && !error && !hasResults && (
            <div style={noResultsStyle}>
              <h3>No results found</h3>
              <p style={{color: '#9FB3CE', fontSize: '0.9rem', marginTop: '8px'}}>Please make sure your words are spelled correctly or try other keywords.</p>
            </div>
          )}
        </div>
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

const sectionTitleStyle = {
  fontSize: '1.4rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '20px',
  letterSpacing: '-0.3px',
};

const categoriesGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
  gap: '16px',
};

const categoryCardStyle = (bgColor) => ({
  height: '180px',
  borderRadius: '16px',
  backgroundColor: bgColor,
  padding: '16px',
  cursor: 'pointer',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
  transition: 'transform 0.2s',
});

const categoryNameStyle = {
  fontSize: '1.4rem',
  fontWeight: '800',
  color: '#fff',
  wordBreak: 'break-word',
  letterSpacing: '-0.5px',
};

const noResultsStyle = {
  textAlign: 'center',
  padding: '80px 0',
};

const sectionBlockStyle = {
  marginBottom: '32px',
};

const subTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: '800',
  color: '#fff',
  marginBottom: '16px',
};

const artistsRowStyle = {
  display: 'flex',
  gap: '20px',
  overflowX: 'auto',
  paddingBottom: '12px',
};


  
                     


