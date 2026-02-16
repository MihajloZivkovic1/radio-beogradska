'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react';
import { RadioScheduler, Track } from '@/lib/scheduler';

// Definiši pesme - OVDE DODAJ SVOJE PESME
const musicTracks: Track[] = [
  {
    id: '1',
    title: 'Learn to know yourself 1',
    artist: 'THEOS',
    url: '/music/muzika1.wav',
    type: 'music'
  },
  {
    id: '2',
    title: 'PAWSA',
    artist: 'TOO COOL TO BE CARELESS',
    url: '/music/muzika2.mp3',
    type: 'music'
  },
  {
    id: '3',
    title: 'Woman',
    artist: 'Doja Cat',
    url: '/music/muzika3.mp3',
    type: 'music'
  },
  {
    id: '4',
    title: 'Walk like egyptian',
    artist: 'Wilman the jesus',
    url: '/music/muzika4.mp3',
    type: 'music'
  }
];

// Definiši džinglove
const jingles: Track[] = [
  {
    id: 'jingle1',
    title: 'Radio Beogradska',
    artist: 'Jingle',
    url: '/jingles/jingle2.mp3',
    type: 'jingle'
  }
];

export default function RadioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [volume, setVolume] = useState(0.7);
  const [canGoPrevious, setCanGoPrevious] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const schedulerRef = useRef<RadioScheduler | null>(null);

  // Inicijalizuj scheduler
  useEffect(() => {
    schedulerRef.current = new RadioScheduler(musicTracks, jingles, 3);
  }, []);

  // Učitaj sledeću pesmu
  const loadNextTrack = () => {
    if (schedulerRef.current) {
      const nextTrack = schedulerRef.current.getNextTrack();
      setCurrentTrack(nextTrack);
      updatePreviousButton();

      if (audioRef.current) {
        audioRef.current.src = nextTrack.url;
        if (isPlaying) {
          audioRef.current.play();
        }
      }
    }
  };

  // Učitaj prethodnu pesmu
  const loadPreviousTrack = () => {
    if (schedulerRef.current) {
      const previousTrack = schedulerRef.current.getPreviousTrack();

      if (previousTrack) {
        setCurrentTrack(previousTrack);
        updatePreviousButton();

        if (audioRef.current) {
          audioRef.current.src = previousTrack.url;
          if (isPlaying) {
            audioRef.current.play();
          }
        }
      }
    }
  };

  // Ažuriraj stanje Previous dugmeta
  const updatePreviousButton = () => {
    if (schedulerRef.current) {
      setCanGoPrevious(schedulerRef.current.hasPrevious());
    }
  };

  // Play/Pause
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (!currentTrack) {
        loadNextTrack();
      }
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Skip na sledeću pesmu
  const skipToNext = () => {
    loadNextTrack();
    if (isPlaying && audioRef.current) {
      audioRef.current.play();
    }
  };

  // Vrati se na prethodnu pesmu
  const skipToPrevious = () => {
    loadPreviousTrack();
    if (isPlaying && audioRef.current) {
      audioRef.current.play();
    }
  };

  // Kada pesma završi, pusti sledeću
  const handleTrackEnd = () => {
    loadNextTrack();
    if (audioRef.current && isPlaying) {
      audioRef.current.play();
    }
  };

  // Promeni volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  return (
    <div className="radio-page">
      <div className="radio-player">

        <header className="radio-header">
          <h1>Radio Beogradska</h1>
          <p>Tvoj zvuk grada</p>
        </header>

        <div className="now-playing">
          {currentTrack ? (
            <>
              <span className="label">
                {currentTrack.type === 'jingle' ? 'ON AIR' : 'NOW PLAYING'}
              </span>
              <h2>{currentTrack.title}</h2>
              <p>{currentTrack.artist}</p>
            </>
          ) : (
            <p className="idle-text">Klikni Play da počne radio</p>
          )}
        </div>

        <div className="controls">
          <button
            onClick={skipToPrevious}
            disabled={!canGoPrevious}
            className="control-btn"
          >
            <SkipBack />
          </button>

          <button onClick={togglePlay} className="play-btn">
            {isPlaying ? <Pause /> : <Play />}
          </button>

          <button onClick={skipToNext} className="control-btn">
            <SkipForward />
          </button>
        </div>

        <div className="volume">
          <Volume2 />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>

        <audio ref={audioRef} onEnded={handleTrackEnd} />
      </div>
    </div>

  );

}
