// All Spotify Web API calls live here, so components stay simple
import { getValidToken } from './spotifyAuth';

const API = 'https://api.spotify.com/v1';

export const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=60';

export async function spotifyFetch(path, options = {}) {
  const token = await getValidToken();
  if (!token) throw new Error('You are not logged in to Spotify.');

  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (res.status === 429) throw new Error('Too many requests. Please wait a moment and try again.');

  if (!res.ok) {
    let message = `Spotify error (${res.status})`;
    try {
      const body = await res.json();
      if (body.error && body.error.message) message = body.error.message;
    } catch {
      
    }
    throw new Error(message);
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}


export function normalizeTrack(track) {
  const images = (track.album && track.album.images) || [];
  return {
    id: track.id,
    uri: track.uri,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    coverUrl: (images[1] || images[0] || {}).url || FALLBACK_COVER,
    duration: Math.round((track.duration_ms || 0) / 1000),
  };
}


export function normalizeSdkTrack(track) {
  const images = (track.album && track.album.images) || [];
  return {
    id: track.id || track.uri,
    uri: track.uri,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    coverUrl: (images[0] || {}).url || FALLBACK_COVER,
    duration: Math.round((track.duration_ms || 0) / 1000),
  };
}

export const getProfile = () => spotifyFetch('/me');

// Development Mode allows a maximum of 10 results per search
export async function searchTracks(query) {
  const data = await spotifyFetch(
    `/search?q=${encodeURIComponent(query)}&type=track&limit=10`
  );
  return data.tracks.items.filter(Boolean).map(normalizeTrack);
}

export const startPlayback = (deviceId, uris, offsetUri) =>
  spotifyFetch(`/me/player/play?device_id=${deviceId}`, {
    method: 'PUT',
    body: JSON.stringify({ uris, offset: { uri: offsetUri } }),
  });
