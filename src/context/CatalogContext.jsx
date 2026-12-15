import React, { createContext, useCallback, useContext, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// The admin's curated list of Spotify tracks (shown on Home)
const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [songs, setSongs] = useLocalStorage('brotify_catalog', []);

  const addSong = useCallback((song) => setSongs((prev) => [song, ...prev]), [setSongs]);

  const deleteSong = useCallback(
    (songId) => setSongs((prev) => prev.filter((s) => s.id !== songId)),
    [setSongs]
  );

  const value = useMemo(() => ({ songs, addSong, deleteSong }), [songs, addSong, deleteSong]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
