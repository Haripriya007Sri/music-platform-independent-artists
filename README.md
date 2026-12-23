# Project 9: Music Platform for Independent Artists (IndieWave)

## Project Overview
A modern, responsive **Music Streaming & Discovery Platform for Independent Artists** built with **React 19** and **Vite**. It features a curated Home page, searchable Music Library, Artist Profiles, interactive HTML5 Audio Player, Listener Favourites & Playlists, and an Artist Studio for uploading and managing tracks.

## Objective
To give independent musicians a clean platform to showcase their biography and catalog while allowing listeners to discover genres, stream original audio tracks, and curate favourites and personal playlists.

## Problem Statement
Independent artists often struggle to get visibility on mainstream platforms, and prototype music apps frequently rely on broken external links. IndieWave ships with 6 original, locally hosted `.wav` audio tracks (`public/audio/`) and supports local audio file uploads.

## Technologies Used
- **React 19 & JavaScript (ES Modules)**
- **Vite 6** — Development server and production bundler
- **HTML5 `<audio>` API** — Play, Pause, Next, Previous, Seek Progress Bar, Volume Control
- **CSS3** — Dark-theme responsive streaming layout
- **Browser `localStorage`** — Prototype persistence for users, artists, songs, favourites, and playlists
- **Node.js `node:test`** — Automated unit tests

## Folder Structure
```text
09_Music_Platform_Independent_Artists/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts (dev, build, test)
├── vite.config.js              # Vite React configuration
├── musicService.test.mjs       # Unit tests for search, playlists, auth & uploads
├── User_Guide.md               # Beginner-friendly usage guide
├── README.md                   # Project documentation
├── public/
│   └── audio/                  # 6 original 10-second WAV synth/melody tracks
└── src/
    ├── main.jsx                # React root mount
    ├── App.jsx                 # Home, Library, Artist Profiles, Favourites, Playlist, Studio & Auth
    ├── MusicPlayer.jsx         # Persistent bottom HTML5 audio player
    ├── musicService.js         # Filtering, account registration, upload/delete & storage helpers
    └── styles.css              # Responsive dark UI styling
```

## Features and Functionalities
- **Home Page**: Featured Artists, Recently Uploaded Songs, Popular Tracks, Music Categories.
- **Artist Section**: Artist Profile (Name, Avatar, Biography, Uploaded Songs).
- **Music Library**: Browse Songs, Search Songs, Filter by Genre, View Artist Details.
- **Music Player**: Play, Pause, Next, Previous, Volume Control, Progress Bar.
- **User Features**: User Registration, Login, Favourite Songs, Personal Playlist.
- **Artist Features**: Artist Registration, Upload Music, Manage Uploaded Songs.

## Dataset / Audio Information
- 4 Featured Independent Artists (`Maya Lin`, `Kael Beats`, `Nova Synth`, `Arjun Rao`) and 6 original `.wav` tracks in `public/audio/`.

## Installation & Execution Instructions
1. Open `E:\PROJECTS\09_Music_Platform_Independent_Artists` in **VS Code**.
2. In the PowerShell terminal (`Ctrl + ~`), run:
   ```powershell
   $env:Path = "$env:LOCALAPPDATA\Programs\nodejs;" + $env:Path
   npm.cmd install
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` in your browser.

## Testing Results (Actual Observed Output)
- **Unit Tests (`npm.cmd test`)**: **4/4 passed** (`filterSongs`, `toggleSongInList`, `registerAccount`, `addUploadedSong` + `removeSong`).
- **Production Build (`npm.cmd run build`)**: **Passed** (`vite build` verified with 0 errors).

## Screenshots
Run `npm.cmd run dev`, open `http://localhost:5173`, and capture screenshots of Home, Music Library, Artist Profile, Artist Studio, and the bottom Music Player.

## Project Outcome
Delivered a complete, playable React music streaming platform with original `.wav` audio files, full listener/artist workflows, and `localStorage` persistence.

## Known Limitations
- Prototype storage uses browser `localStorage` and `URL.createObjectURL()` for newly uploaded audio files (uploaded local files play during the active browser session; a cloud object store + backend API is needed for permanent multi-user audio hosting).
