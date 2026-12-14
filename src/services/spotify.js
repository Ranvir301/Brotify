import { getValidToken } from './spotifyAuth';

const API = 'https://api.spotify.com/v1';

export const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=60';

export async function spotifyFetch(path, options = {}) {
  const token = await getValidToken();
  if (!token) throw new Error('You are not logged in to Spotify.');

  const url = path.startsWith('http') ? path : `${API}${path}`;

  const res = await fetch(url, {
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


export function normalizeTrack(track, fallbackCover) {
  const images = (track.album && track.album.images) || [];
  return {
    id: track.id,
    uri: track.uri,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    artistIds: track.artists.map((a) => a.id),
    coverUrl: (images[1] || images[0] || {}).url || fallbackCover || FALLBACK_COVER,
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

export async function searchTracks(query) {
  const data = await spotifyFetch(
    `/search?q=${encodeURIComponent(query)}&type=track&limit=10`
  );
  return data.tracks.items.filter(Boolean).map((t) => normalizeTrack(t));
}

export const startPlayback = (deviceId, uris, offsetUri) =>
  spotifyFetch(`/me/player/play?device_id=${deviceId}`, {
    method: 'PUT',
    body: JSON.stringify({ uris, offset: { uri: offsetUri } }),
  });


export function normalizeArtist(artist) {
  const images = artist.images || [];
  return {
    id: artist.id,
    name: artist.name,
    imageUrl: (images[1] || images[0] || {}).url || null,
    genres: artist.genres || [],
  };
}

export function normalizeAlbum(album) {
  const images = album.images || [];
  return {
    id: album.id,
    name: album.name,
    coverUrl: (images[1] || images[0] || {}).url || FALLBACK_COVER,
    year: (album.release_date || '').slice(0, 4),
    type: album.album_type || 'album',
    totalTracks: album.total_tracks || 0,
    artist: (album.artists || []).map((a) => a.name).join(', '),
  };
}

export function dedupeSongs(list) {
  const seen = new Set();
  return list.filter((song) => {
    const key = song.title.toLowerCase();
    if (seen.has(song.id) || seen.has(key)) return false;
    seen.add(song.id);
    seen.add(key);
    return true;
  });
}

export async function searchAll(query) {
  const data = await spotifyFetch(
    `/search?q=${encodeURIComponent(query)}&type=track,artist&limit=10`
  );
  const tracks = ((data.tracks && data.tracks.items) || []).filter(Boolean);
  const artists = ((data.artists && data.artists.items) || []).filter(Boolean);
  return {
    tracks: tracks.map((t) => normalizeTrack(t)),
    artists: artists.map(normalizeArtist),
  };
}

export async function getArtist(artistId) {
  return normalizeArtist(await spotifyFetch(`/artists/${artistId}`));
}


export async function getArtistSongs(artist, startOffset = 0) {
  const query = encodeURIComponent(`artist:"${artist.name}"`);
  const offsets = [startOffset, startOffset + 10, startOffset + 20];

  const pages = await Promise.all(
    offsets.map((offset) =>
      spotifyFetch(`/search?q=${query}&type=track&limit=10&offset=${offset}`).then(
        (data) => ((data.tracks && data.tracks.items) || []).filter(Boolean)
      )
    )
  );

  const allTracks = pages.flat();
  const songs = dedupeSongs(
    allTracks
      .filter((t) => t.artists.some((a) => a.id === artist.id)) 
      .map((t) => normalizeTrack(t))
  );

  const nextOffset = startOffset + 30;
  const hasMore = pages.every((p) => p.length === 10) && nextOffset <= 970;
  return { songs, nextOffset, hasMore };
}

export async function getArtistAlbums(artistId, startOffset = 0) {
  const offsets = [startOffset, startOffset + 10, startOffset + 20];

  const pages = await Promise.all(
    offsets.map((offset) =>
      spotifyFetch(
        `/artists/${artistId}/albums?include_groups=album,single&limit=10&offset=${offset}`
      )
    )
  );

  const albums = pages
    .flatMap((page) => (page.items || []).filter(Boolean))
    .map(normalizeAlbum);

  return {
    albums,
    nextOffset: startOffset + 30,
    hasMore: Boolean(pages[2] && pages[2].next),
  };
}

export async function getAlbum(albumId) {
  const data = await spotifyFetch(`/albums/${albumId}`);
  const album = normalizeAlbum(data);

  let items = (data.tracks && data.tracks.items) || [];
  let next = data.tracks && data.tracks.next;
  let pagesLoaded = 0;
  while (next && pagesLoaded < 10) {
    const page = await spotifyFetch(next);
    items = items.concat(page.items || []);
    next = page.next;
    pagesLoaded += 1;
  }

  const tracks = items.filter(Boolean).map((t) => normalizeTrack(t, album.coverUrl));
  return { album, tracks };
}
