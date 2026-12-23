import { useEffect, useMemo, useState } from "react";
import MusicPlayer from "./MusicPlayer";
import {
  GENRES,
  INITIAL_ARTISTS,
  INITIAL_SONGS,
  STORAGE_KEYS,
  addUploadedSong,
  filterSongs,
  loadJson,
  registerAccount,
  removeSong,
  saveJson,
  toggleSongInList,
} from "./musicService";

export default function App() {
  const [artists, setArtists] = useState(() => loadJson(STORAGE_KEYS.ARTISTS, INITIAL_ARTISTS));
  const [songs, setSongs] = useState(() => loadJson(STORAGE_KEYS.SONGS, INITIAL_SONGS));
  const [accounts, setAccounts] = useState(() => loadJson(STORAGE_KEYS.USERS, []));
  const [session, setSession] = useState(() => loadJson(STORAGE_KEYS.SESSION, null));
  const [favorites, setFavorites] = useState(() => loadJson(STORAGE_KEYS.FAVORITES, ["SNG-101"]));
  const [playlist, setPlaylist] = useState(() => loadJson(STORAGE_KEYS.PLAYLIST, ["SNG-102", "SNG-104"]));

  const [page, setPage] = useState("home");
  const [selectedArtistId, setSelectedArtistId] = useState(INITIAL_ARTISTS[0].id);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("All");

  const [currentSongId, setCurrentSongId] = useState(INITIAL_SONGS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);

  // Auth & Upload form states
  const [authMode, setAuthMode] = useState("login"); // login | registerUser | registerArtist
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authGenre, setAuthGenre] = useState("Indie Rock");
  const [authBio, setAuthBio] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadGenre, setUploadGenre] = useState("Indie Rock");
  const [uploadFileUrl, setUploadFileUrl] = useState("");
  const [uploadMsg, setUploadMsg] = useState("");

  useEffect(() => saveJson(STORAGE_KEYS.ARTISTS, artists), [artists]);
  useEffect(() => saveJson(STORAGE_KEYS.SONGS, songs), [songs]);
  useEffect(() => saveJson(STORAGE_KEYS.USERS, accounts), [accounts]);
  useEffect(() => saveJson(STORAGE_KEYS.SESSION, session), [session]);
  useEffect(() => saveJson(STORAGE_KEYS.FAVORITES, favorites), [favorites]);
  useEffect(() => saveJson(STORAGE_KEYS.PLAYLIST, playlist), [playlist]);

  const currentSong = songs.find((s) => s.id === currentSongId) || songs[0] || null;

  function playSong(song) {
    setCurrentSongId(song.id);
    setIsPlaying(true);
    setSongs((prev) => prev.map((s) => (s.id === song.id ? { ...s, plays: s.plays + 1 } : s)));
  }

  function handleNext() {
    if (songs.length === 0) return;
    const idx = songs.findIndex((s) => s.id === currentSongId);
    const next = songs[(idx + 1) % songs.length];
    setCurrentSongId(next.id);
    setIsPlaying(true);
  }

  function handlePrev() {
    if (songs.length === 0) return;
    const idx = songs.findIndex((s) => s.id === currentSongId);
    const prevIdx = (idx - 1 + songs.length) % songs.length;
    setCurrentSongId(songs[prevIdx].id);
    setIsPlaying(true);
  }

  function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthMsg("");
    try {
      if (authMode === "login") {
        const found = accounts.find(
          (a) => a.email.toLowerCase() === authEmail.trim().toLowerCase() && a.password === authPass
        );
        if (!found) {
          setAuthMsg("Invalid email or password. Register first or use Demo Login.");
          return;
        }
        setSession(found);
        setPage("home");
      } else {
        const role = authMode === "registerArtist" ? "artist" : "listener";
        const res = registerAccount(accounts, {
          name: authName,
          email: authEmail,
          password: authPass,
          role,
          bio: authBio,
          genre: authGenre,
        });
        setAccounts(res.accounts);
        if (role === "artist") {
          const initials = res.account.name
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          setArtists((prev) => [
            ...prev,
            {
              id: res.account.id,
              name: res.account.name,
              genre: authGenre,
              avatar: initials || "AR",
              color: "#0f766e",
              bio: authBio || "Independent artist on IndieWave.",
            },
          ]);
        }
        setSession(res.account);
        setPage(role === "artist" ? "studio" : "home");
      }
    } catch (err) {
      setAuthMsg(err.message);
    }
  }

  function handleUpload(e) {
    e.preventDefault();
    setUploadMsg("");
    if (!session || session.role !== "artist") {
      setUploadMsg("Please sign in as an Artist to upload songs.");
      return;
    }
    try {
      const updated = addUploadedSong(songs, {
        title: uploadTitle,
        artistId: session.id,
        artistName: session.name,
        genre: uploadGenre,
        audioUrl: uploadFileUrl || "/audio/midnight_echoes.wav",
      });
      setSongs(updated);
      setUploadTitle("");
      setUploadFileUrl("");
      setUploadMsg("Track uploaded to the IndieWave library!");
    } catch (err) {
      setUploadMsg(err.message);
    }
  }

  const filteredSongs = useMemo(
    () => filterSongs(songs, { search, genre: genreFilter }),
    [songs, search, genreFilter]
  );

  const popularSongs = useMemo(
    () => [...songs].sort((a, b) => b.plays - a.plays).slice(0, 4),
    [songs]
  );

  const recentSongs = useMemo(
    () => [...songs].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)).slice(0, 4),
    [songs]
  );

  const selectedArtist = artists.find((a) => a.id === selectedArtistId) || artists[0];

  function renderSongRow(s) {
    const isFav = favorites.includes(s.id);
    const inPl = playlist.includes(s.id);
    const active = currentSong?.id === s.id;
    return (
      <div className={`song-row ${active ? "playing" : ""}`} key={s.id}>
        <div>
          <div style={{ fontWeight: 700 }}>{s.title}</div>
          <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
            <button
              style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", padding: 0 }}
              onClick={() => {
                setSelectedArtistId(s.artistId);
                setPage("artist");
              }}
            >
              {s.artistName}
            </button>{" "}
            • {s.genre} • {s.plays} plays
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button className="btn btn-primary btn-sm" onClick={() => playSong(s)}>
            {active && isPlaying ? "Playing" : "Play"}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setFavorites((prev) => toggleSongInList(prev, s.id))}
          >
            {isFav ? "★ Favourited" : "☆ Favourite"}
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setPlaylist((prev) => toggleSongInList(prev, s.id))}
          >
            {inPl ? "✓ In Playlist" : "+ Playlist"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="app-shell">
        <aside className="sidebar">
          <div>
            <div className="brand">IndieWave</div>
            <button className={`nav-btn ${page === "home" ? "active" : ""}`} onClick={() => setPage("home")}>
              Home
            </button>
            <button className={`nav-btn ${page === "library" ? "active" : ""}`} onClick={() => setPage("library")}>
              Music Library
            </button>
            <button className={`nav-btn ${page === "artist" ? "active" : ""}`} onClick={() => setPage("artist")}>
              Artist Profiles
            </button>
            <button className={`nav-btn ${page === "favorites" ? "active" : ""}`} onClick={() => setPage("favorites")}>
              Favourites ({favorites.length})
            </button>
            <button className={`nav-btn ${page === "playlist" ? "active" : ""}`} onClick={() => setPage("playlist")}>
              My Playlist ({playlist.length})
            </button>
            <button className={`nav-btn ${page === "studio" ? "active" : ""}`} onClick={() => setPage("studio")}>
              Artist Studio
            </button>
          </div>
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14, fontSize: "0.84rem" }}>
            {session ? (
              <>
                <div style={{ fontWeight: 700 }}>{session.name}</div>
                <div style={{ color: "var(--muted)", marginBottom: 8 }}>
                  {session.role === "artist" ? "Artist Account" : "Listener Account"}
                </div>
                <button className="btn btn-secondary btn-sm" style={{ width: "100%" }} onClick={() => setSession(null)}>
                  Logout
                </button>
              </>
            ) : (
              <button className="btn btn-primary btn-sm" style={{ width: "100%" }} onClick={() => setPage("auth")}>
                Login / Register
              </button>
            )}
          </div>
        </aside>

        <main className="main-content">
          {page === "home" && (
            <>
              <div className="page-header">
                <h2>Discover Independent Music</h2>
                <button className="btn btn-secondary btn-sm" onClick={() => setPage("library")}>
                  Browse All Tracks →
                </button>
              </div>

              <h3 className="section-title">Music Categories</h3>
              <div className="pill-row">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    className="pill"
                    onClick={() => {
                      setGenreFilter(g);
                      setPage("library");
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <h3 className="section-title">Featured Artists</h3>
              <div className="card-grid">
                {artists.map((a) => (
                  <div className="card" key={a.id}>
                    <div className="avatar" style={{ background: a.color }}>
                      {a.avatar}
                    </div>
                    <div style={{ fontWeight: 700 }}>{a.name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--accent)", marginBottom: 6 }}>{a.genre}</div>
                    <p style={{ fontSize: "0.84rem", color: "var(--muted)", marginBottom: 12 }}>{a.bio}</p>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSelectedArtistId(a.id);
                        setPage("artist");
                      }}
                    >
                      View Profile
                    </button>
                  </div>
                ))}
              </div>

              <h3 className="section-title">Popular Tracks</h3>
              {popularSongs.map(renderSongRow)}

              <h3 className="section-title">Recently Uploaded Songs</h3>
              {recentSongs.map(renderSongRow)}
            </>
          )}

          {page === "library" && (
            <>
              <div className="page-header">
                <h2>Music Library</h2>
              </div>
              <div className="toolbar">
                <input
                  className="input"
                  placeholder="Search songs, artists, or genres..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)}>
                  <option value="All">All Genres</option>
                  {GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              {filteredSongs.length === 0 ? (
                <p style={{ color: "var(--muted)" }}>No matching tracks found.</p>
              ) : (
                filteredSongs.map(renderSongRow)
              )}
            </>
          )}

          {page === "artist" && selectedArtist && (
            <>
              <div className="page-header">
                <h2>Artist Profile</h2>
                <select
                  style={{ width: "auto" }}
                  value={selectedArtist.id}
                  onChange={(e) => setSelectedArtistId(e.target.value)}
                >
                  {artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="card" style={{ display: "flex", gap: 18, alignItems: "center", marginBottom: 20 }}>
                <div className="avatar" style={{ background: selectedArtist.color, width: 72, height: 72, fontSize: "1.4rem", marginBottom: 0 }}>
                  {selectedArtist.avatar}
                </div>
                <div>
                  <h3 style={{ fontSize: "1.3rem" }}>{selectedArtist.name}</h3>
                  <div style={{ color: "var(--accent)", fontSize: "0.9rem", marginBottom: 6 }}>{selectedArtist.genre}</div>
                  <p style={{ color: "var(--muted)", fontSize: "0.92rem" }}>{selectedArtist.bio}</p>
                </div>
              </div>
              <h3 className="section-title">Uploaded Songs</h3>
              {songs.filter((s) => s.artistId === selectedArtist.id).map(renderSongRow)}
            </>
          )}

          {page === "favorites" && (
            <>
              <div className="page-header">
                <h2>Favourite Songs</h2>
              </div>
              {songs.filter((s) => favorites.includes(s.id)).length === 0 ? (
                <p style={{ color: "var(--muted)" }}>No favourite songs yet.</p>
              ) : (
                songs.filter((s) => favorites.includes(s.id)).map(renderSongRow)
              )}
            </>
          )}

          {page === "playlist" && (
            <>
              <div className="page-header">
                <h2>Personal Playlist</h2>
              </div>
              {songs.filter((s) => playlist.includes(s.id)).length === 0 ? (
                <p style={{ color: "var(--muted)" }}>Your playlist is empty. Add songs from the library!</p>
              ) : (
                songs.filter((s) => playlist.includes(s.id)).map(renderSongRow)
              )}
            </>
          )}

          {page === "studio" && (
            <>
              <div className="page-header">
                <h2>Artist Studio — Upload & Manage Songs</h2>
              </div>
              {!session || session.role !== "artist" ? (
                <div className="card">
                  <p style={{ marginBottom: 12 }}>
                    Sign in or register as an <strong>Artist</strong> to upload new tracks and manage your catalog.
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setAuthMode("registerArtist");
                      setPage("auth");
                    }}
                  >
                    Register as Independent Artist
                  </button>
                </div>
              ) : (
                <>
                  <div className="card" style={{ marginBottom: 20 }}>
                    <h3 style={{ marginBottom: 12 }}>Upload New Track ({session.name})</h3>
                    {uploadMsg && <p style={{ color: "var(--accent)", marginBottom: 10 }}>{uploadMsg}</p>}
                    <form onSubmit={handleUpload} style={{ display: "grid", gap: 12 }}>
                      <input
                        className="input"
                        placeholder="Song Title"
                        value={uploadTitle}
                        onChange={(e) => setUploadTitle(e.target.value)}
                      />
                      <select value={uploadGenre} onChange={(e) => setUploadGenre(e.target.value)}>
                        {GENRES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <div>
                        <label style={{ display: "block", fontSize: "0.84rem", color: "var(--muted)", marginBottom: 4 }}>
                          Audio File (.wav / .mp3 — optional, defaults to sample synth track)
                        </label>
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) setUploadFileUrl(URL.createObjectURL(file));
                          }}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ width: "fit-content" }}>
                        Upload Track
                      </button>
                    </form>
                  </div>

                  <h3 className="section-title">Manage Your Uploaded Songs</h3>
                  {songs.filter((s) => s.artistId === session.id).length === 0 ? (
                    <p style={{ color: "var(--muted)" }}>You haven't uploaded any tracks yet.</p>
                  ) : (
                    songs
                      .filter((s) => s.artistId === session.id)
                      .map((s) => (
                        <div className="song-row" key={s.id}>
                          <div>
                            <strong>{s.title}</strong> ({s.genre}) • {s.plays} plays
                          </div>
                          <div style={{ display: "flex", gap: 8 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => playSong(s)}>
                              Play
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setSongs((prev) => removeSong(prev, s.id, session.id))}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                  )}
                </>
              )}
            </>
          )}

          {page === "auth" && (
            <div className="card" style={{ maxWidth: 460 }}>
              <h2 style={{ marginBottom: 12 }}>
                {authMode === "login"
                  ? "Sign In"
                  : authMode === "registerArtist"
                  ? "Artist Registration"
                  : "Listener Registration"}
              </h2>
              <div className="pill-row" style={{ marginBottom: 14 }}>
                <button className={`pill ${authMode === "login" ? "active" : ""}`} onClick={() => setAuthMode("login")}>
                  Login
                </button>
                <button className={`pill ${authMode === "registerUser" ? "active" : ""}`} onClick={() => setAuthMode("registerUser")}>
                  User Sign Up
                </button>
                <button className={`pill ${authMode === "registerArtist" ? "active" : ""}`} onClick={() => setAuthMode("registerArtist")}>
                  Artist Sign Up
                </button>
              </div>
              {authMsg && <p style={{ color: "var(--danger)", marginBottom: 10 }}>{authMsg}</p>}
              <form onSubmit={handleAuthSubmit} style={{ display: "grid", gap: 10 }}>
                {authMode !== "login" && (
                  <input
                    className="input"
                    placeholder={authMode === "registerArtist" ? "Artist / Band Name" : "Full Name"}
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                  />
                )}
                <input
                  className="input"
                  type="email"
                  placeholder="Email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                />
                <input
                  className="input"
                  type="password"
                  placeholder="Password"
                  value={authPass}
                  onChange={(e) => setAuthPass(e.target.value)}
                />
                {authMode === "registerArtist" && (
                  <>
                    <select value={authGenre} onChange={(e) => setAuthGenre(e.target.value)}>
                      {GENRES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows="3"
                      placeholder="Short Artist Biography..."
                      value={authBio}
                      onChange={(e) => setAuthBio(e.target.value)}
                    />
                  </>
                )}
                <button type="submit" className="btn btn-primary">
                  {authMode === "login" ? "Login" : "Create Account"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      <MusicPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNext={handleNext}
        onPrev={handlePrev}
      />
    </div>
  );
}
