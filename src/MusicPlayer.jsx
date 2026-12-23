import { useEffect, useRef, useState } from "react";

function fmtTime(sec) {
  if (!Number.isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function MusicPlayer({ currentSong, isPlaying, onTogglePlay, onNext, onPrev }) {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;
    audio.volume = volume;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [currentSong, isPlaying, volume]);

  function handleSeek(e) {
    const val = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  }

  return (
    <footer className="player-bar">
      <audio
        ref={audioRef}
        src={currentSong?.audioUrl || ""}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={onNext}
      />
      <div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
          {currentSong ? currentSong.title : "Select a track to play"}
        </div>
        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {currentSong ? `${currentSong.artistName} • ${currentSong.genre}` : "IndieWave Player"}
        </div>
      </div>

      <div className="player-controls">
        <div className="player-buttons">
          <button className="btn btn-secondary btn-sm" onClick={onPrev} disabled={!currentSong}>
            Prev
          </button>
          <button className="btn btn-primary btn-sm" onClick={onTogglePlay} disabled={!currentSong}>
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={onNext} disabled={!currentSong}>
            Next
          </button>
        </div>
        <div className="progress-row">
          <span>{fmtTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 10}
            step="0.1"
            value={currentTime}
            onChange={handleSeek}
            style={{ flex: 1 }}
            aria-label="Playback progress"
          />
          <span>{fmtTime(duration)}</span>
        </div>
      </div>

      <div className="volume-row">
        <span>Vol</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Volume control"
        />
      </div>
    </footer>
  );
}
