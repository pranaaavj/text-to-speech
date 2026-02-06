import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Loader2 } from 'lucide-react';

const AudioPlayer = ({ audioUrls, isLoading, onPlay }) => {
  const audioRef = useRef(null);
  // Initialize state based on props (since we are remounting on new audio)
  const [isPlaying, setIsPlaying] = useState(audioUrls && audioUrls.length > 0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(audioUrls && audioUrls.length > 0);

  const handlePlayClick = () => {
    if (isLoading) return;

    // If we have no audio yet, trigger generation
    if (!audioUrls || audioUrls.length === 0) {
      onPlay();
      return;
    }

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      setAutoPlay(false);
    } else {
      const playPromise = audioRef.current?.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setAutoPlay(true);
          })
          .catch((error) => {
            console.error('Playback failed:', error);
            setIsPlaying(false);
          });
      }
    }
  };

  const handleEnded = () => {
    // If there are more chunks, play next
    if (audioUrls && currentIndex < audioUrls.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsPlaying(false);
      setCurrentIndex(0);
      setAutoPlay(false);
    }
  };

  // Effect to play next chunk or initial chunk if autoPlay is true
  useEffect(() => {
    if (audioUrls && audioUrls.length > 0 && autoPlay && audioRef.current) {
      // Build a small delay to ensure DOM is ready/ref is attached
      const timeoutId = setTimeout(() => {
        const playPromise = audioRef.current?.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch((err) => {
              console.error('Auto-play failed:', err);
              setIsPlaying(false);
            });
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    }
  }, [currentIndex, audioUrls, autoPlay]);

  const currentUrl =
    audioUrls && audioUrls.length > 0 ? audioUrls[currentIndex].url : null;

  return (
    <div className='w-full max-w-md flex flex-col items-center'>
      {currentUrl && (
        <audio
          ref={audioRef}
          src={currentUrl}
          onEnded={handleEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className='hidden'
        />
      )}

      <button
        onClick={handlePlayClick}
        disabled={isLoading}
        className={`
          flex items-center justify-center w-16 h-16 rounded-full 
          shadow-lg transition-all transform hover:scale-105 active:scale-95
          ${
            isLoading
              ? 'bg-gray-700 cursor-not-allowed text-gray-400'
              : 'bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white'
          }
        `}>
        {isLoading ? (
          <Loader2
            className='animate-spin'
            size={32}
          />
        ) : isPlaying ? (
          <Pause
            size={32}
            fill='currentColor'
          />
        ) : (
          <Play
            size={32}
            fill='currentColor'
            className='ml-1'
          />
        )}
      </button>

      <p className='mt-4 text-sm text-gray-400 font-medium'>
        {isLoading
          ? 'Generating Audio...'
          : isPlaying
            ? 'Playing...'
            : 'Press to Speak'}
      </p>
    </div>
  );
};

export default AudioPlayer;
