# Step-by-Step User Guide — IndieWave Music Platform

## 1. Run in VS Code
1. Open `E:\PROJECTS\09_Music_Platform_Independent_Artists` in **VS Code**.
2. Open the PowerShell terminal (`Ctrl + ~`) and run:
   ```powershell
   $env:Path = "$env:LOCALAPPDATA\Programs\nodejs;" + $env:Path
   npm.cmd run dev
   ```
3. Open `http://localhost:5173` in your browser.

## 2. Exploring & Playing Music
- **Home**: Browse Music Categories, Featured Artists, Popular Tracks, and Recently Uploaded Songs.
- **Music Library**: Search songs/artists or filter by genre (`Indie Rock`, `Lo-Fi`, `Electronic`, `Acoustic`, `Hip-Hop`, `Jazz`).
- **Music Player**: Use the bottom player bar for **Play**, **Pause**, **Prev**, **Next**, **Progress Bar**, and **Volume Control** (all 6 tracks have original `.wav` audio in `public/audio/`).
- **Listener Features**: Register/Login via **Login / Register**, mark **Favourites**, and curate **My Playlist**.
- **Artist Features**: Register as an **Artist** in **Login / Register → Artist Sign Up**, then open **Artist Studio** to upload new tracks (including local `.mp3`/`.wav` files) and manage/delete your uploaded songs.
