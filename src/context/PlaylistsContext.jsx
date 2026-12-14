import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const PlaylistsContext = createContext(null);

// Only keep the fields we need, same shape as Liked Songs
const pickSong = (song) => ({
  id: song.id,
  uri: song.uri,
  title: song.title,
  artist: song.artist,
  coverUrl: song.coverUrl,
  duration: song.duration,
});

// Short, URL-friendly id like "pl_k3x9a2" (old longer ids keep working)
const makeId = (existing = []) => {
  const taken = new Set(existing.map((p) => p.id));
  let id;
  do {
    id = `pl_${Math.random().toString(36).slice(2, 8)}`;
  } while (taken.has(id));
  return id;
};

export function PlaylistsProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [playlists, setPlaylists] = useState([]);

  // every Spotify user gets their own playlists
  const storageKey = user ? `brotify_playlists_${user.id}` : null;

  // always holds the newest list, so several quick actions never use stale data
  const playlistsRef = useRef([]);

  useEffect(() => {
    let loaded = [];
    if (storageKey) {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (Array.isArray(saved)) loaded = saved;
      } catch {
        loaded = [];
      }
    }
    playlistsRef.current = loaded;
    setPlaylists(loaded);
  }, [storageKey]);

  // save + update state in one place
  const commit = useCallback(
    (updated) => {
      if (!storageKey) return;
      playlistsRef.current = updated;
      setPlaylists(updated);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {
        showToast('Could not save your playlists (storage full?)', 'error');
      }
    },
    [storageKey, showToast]
  );

  const getPlaylist = useCallback(
    (playlistId) => playlists.find((p) => p.id === playlistId) || null,
    [playlists]
  );

  // Returns the new playlist (or null). Pass a song to put it in the playlist straight away.
  const createPlaylist = useCallback(
    (name, description = '', firstSong = null) => {
      const cleanName = (name || '').trim();
      if (!storageKey || !cleanName) return null;

      const playlist = {
        id: makeId(playlistsRef.current),
        name: cleanName,
        description: (description || '').trim(),
        createdAt: Date.now(),
        songs: firstSong ? [pickSong(firstSong)] : [],
      };
      commit([playlist, ...playlistsRef.current]);
      showToast(firstSong ? `Created "${cleanName}" and added the song` : `Created "${cleanName}"`);
      return playlist;
    },
    [storageKey, commit, showToast]
  );

  const updatePlaylist = useCallback(
    (playlistId, { name, description }) => {
      const cleanName = (name || '').trim();
      if (!cleanName) return;
      commit(
        playlistsRef.current.map((p) =>
          p.id === playlistId ? { ...p, name: cleanName, description: (description || '').trim() } : p
        )
      );
      showToast('Playlist updated');
    },
    [commit, showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId) => {
      commit(playlistsRef.current.filter((p) => p.id !== playlistId));
      showToast('Playlist deleted');
    },
    [commit, showToast]
  );

  const addSongToPlaylist = useCallback(
    (playlistId, song) => {
      const playlist = playlistsRef.current.find((p) => p.id === playlistId);
      if (!playlist) return;
      if (playlist.songs.some((s) => s.id === song.id)) {
        showToast(`Already in "${playlist.name}"`, 'error');
        return;
      }
      commit(
        playlistsRef.current.map((p) =>
          p.id === playlistId ? { ...p, songs: [...p.songs, pickSong(song)] } : p
        )
      );
      showToast(`Added to "${playlist.name}"`);
    },
    [commit, showToast]
  );

  const removeSongFromPlaylist = useCallback(
    (playlistId, songId) => {
      commit(
        playlistsRef.current.map((p) =>
          p.id === playlistId ? { ...p, songs: p.songs.filter((s) => s.id !== songId) } : p
        )
      );
      showToast('Removed from playlist');
    },
    [commit, showToast]
  );

  // Move a song one step up (-1) or down (+1)
  const moveSong = useCallback(
    (playlistId, songId, direction) => {
      commit(
        playlistsRef.current.map((p) => {
          if (p.id !== playlistId) return p;
          const from = p.songs.findIndex((s) => s.id === songId);
          const to = from + direction;
          if (from < 0 || to < 0 || to >= p.songs.length) return p;
          const songs = [...p.songs];
          [songs[from], songs[to]] = [songs[to], songs[from]];
          return { ...p, songs };
        })
      );
    },
    [commit]
  );

  const value = useMemo(
    () => ({
      playlists, getPlaylist, createPlaylist, updatePlaylist, deletePlaylist,
      addSongToPlaylist, removeSongFromPlaylist, moveSong,
    }),
    [
      playlists, getPlaylist, createPlaylist, updatePlaylist, deletePlaylist,
      addSongToPlaylist, removeSongFromPlaylist, moveSong,
    ]
  );

  return <PlaylistsContext.Provider value={value}>{children}</PlaylistsContext.Provider>;
}

export const usePlaylists = () => useContext(PlaylistsContext);