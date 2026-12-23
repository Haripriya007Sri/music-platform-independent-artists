// Pure data, auth, library search/filter, favorites, playlist & artist upload helpers

export const STORAGE_KEYS = {
  ARTISTS: "indiewave_artists_v1",
  SONGS: "indiewave_songs_v1",
  USERS: "indiewave_users_v1",
  SESSION: "indiewave_session_v1",
  FAVORITES: "indiewave_favorites_v1",
  PLAYLIST: "indiewave_playlist_v1",
};

export const GENRES = ["Indie Rock", "Lo-Fi", "Electronic", "Acoustic", "Hip-Hop", "Jazz"];

export const INITIAL_ARTISTS = [
  {
    id: "ART-01",
    name: "Maya Lin",
    genre: "Indie Rock",
    avatar: "ML",
    color: "#1e3a5f",
    bio: "Independent singer-songwriter blending atmospheric guitars with reflective lyrics.",
  },
  {
    id: "ART-02",
    name: "Kael Beats",
    genre: "Lo-Fi",
    avatar: "KB",
    color: "#0f766e",
    bio: "Bedroom producer crafting warm, study-ready lo-fi and chillhop soundscapes.",
  },
  {
    id: "ART-03",
    name: "Nova Synth",
    genre: "Electronic",
    avatar: "NS",
    color: "#4338ca",
    bio: "Synthwave & ambient electronic artist exploring analog arpeggios and neon grooves.",
  },
  {
    id: "ART-04",
    name: "Arjun Rao",
    genre: "Acoustic",
    avatar: "AR",
    color: "#b45309",
    bio: "Fingerstyle acoustic guitarist recording intimate live-room sessions.",
  },
];

export const INITIAL_SONGS = [
  {
    id: "SNG-101",
    title: "Midnight Echoes",
    artistId: "ART-01",
    artistName: "Maya Lin",
    genre: "Indie Rock",
    duration: "0:10",
    plays: 1420,
    uploadedAt: "2026-12-18",
    audioUrl: "/audio/midnight_echoes.wav",
  },
  {
    id: "SNG-102",
    title: "Rainy Window Lo-Fi",
    artistId: "ART-02",
    artistName: "Kael Beats",
    genre: "Lo-Fi",
    duration: "0:10",
    plays: 2180,
    uploadedAt: "2026-12-20",
    audioUrl: "/audio/rainy_lofi.wav",
  },
  {
    id: "SNG-103",
    title: "Neon Horizon",
    artistId: "ART-03",
    artistName: "Nova Synth",
    genre: "Electronic",
    duration: "0:10",
    plays: 1890,
    uploadedAt: "2026-12-15",
    audioUrl: "/audio/neon_horizon.wav",
  },
  {
    id: "SNG-104",
    title: "Acoustic Dawn",
    artistId: "ART-04",
    artistName: "Arjun Rao",
    genre: "Acoustic",
    duration: "0:10",
    plays: 980,
    uploadedAt: "2026-12-21",
    audioUrl: "/audio/acoustic_dawn.wav",
  },
  {
    id: "SNG-105",
    title: "Urban Pulse",
    artistId: "ART-02",
    artistName: "Kael Beats",
    genre: "Hip-Hop",
    duration: "0:10",
    plays: 1640,
    uploadedAt: "2026-12-12",
    audioUrl: "/audio/urban_pulse.wav",
  },
  {
    id: "SNG-106",
    title: "Velvet Jazz Lounge",
    artistId: "ART-04",
    artistName: "Arjun Rao",
    genre: "Jazz",
    duration: "0:10",
    plays: 1210,
    uploadedAt: "2026-12-19",
    audioUrl: "/audio/velvet_jazz.wav",
  },
];

export function filterSongs(songs, { search = "", genre = "All" } = {}) {
  const q = search.trim().toLowerCase();
  return songs.filter((s) => {
    const matchQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.artistName.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q);
    const matchGenre = genre === "All" || s.genre === genre;
    return matchQ && matchGenre;
  });
}

export function toggleSongInList(list, songId) {
  return list.includes(songId) ? list.filter((id) => id !== songId) : [...list, songId];
}

export function addUploadedSong(songs, { title, artistId, artistName, genre, audioUrl }) {
  if (!title || !title.trim()) throw new Error("Song title is required.");
  if (!artistId || !artistName) throw new Error("Artist profile is required.");
  const nextNum =
    songs.reduce((max, s) => {
      const m = /^SNG-(\d+)$/.exec(s.id || "");
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100) + 1;

  const newSong = {
    id: `SNG-${nextNum}`,
    title: title.trim(),
    artistId,
    artistName,
    genre: genre || "Indie Rock",
    duration: "0:10",
    plays: 0,
    uploadedAt: new Date().toISOString().slice(0, 10),
    audioUrl: audioUrl || "/audio/midnight_echoes.wav",
  };
  return [newSong, ...songs];
}

export function removeSong(songs, songId, artistId) {
  return songs.filter((s) => !(s.id === songId && s.artistId === artistId));
}

export function registerAccount(accounts, { name, email, password, role = "listener", bio = "", genre = "Indie Rock" }) {
  if (!name?.trim() || !email?.trim() || !password?.trim()) {
    throw new Error("Name, email, and password are required.");
  }
  const normalized = email.trim().toLowerCase();
  if (accounts.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error("An account with this email already exists.");
  }
  const account = {
    id: `${role === "artist" ? "ART" : "USR"}-${Date.now()}`,
    name: name.trim(),
    email: normalized,
    password,
    role,
    bio: bio.trim(),
    genre,
  };
  return { accounts: [...accounts, account], account };
}

export function loadJson(key, fallback, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key, val, storage = typeof localStorage !== "undefined" ? localStorage : null) {
  if (storage) {
    storage.setItem(key, JSON.stringify(val));
  }
}
