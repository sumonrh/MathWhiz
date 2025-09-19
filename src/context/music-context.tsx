'use client';

import React, { createContext, useContext, useState, useRef, useCallback, ReactNode, useEffect } from 'react';

interface MusicContextType {
  isPlaying: boolean;
  togglePlay: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio on the client side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!audioRef.current) {
        audioRef.current = new Audio('/background-music.mp3');
        audioRef.current.loop = true;
      }
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;

    const audio = audioRef.current;
    
    setIsPlaying(prevIsPlaying => {
        const newIsPlaying = !prevIsPlaying;
        if (newIsPlaying) {
            audio.play().catch(error => {
                console.error("Audio play failed. A user interaction is likely required.", error);
                // If play fails, we should probably revert the state.
                return false;
            });
        } else {
            audio.pause();
        }
        return newIsPlaying;
    });

  }, []);

  return (
    <MusicContext.Provider value={{ isPlaying, togglePlay }}>
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const context = useContext(MusicContext);
  if (context === undefined) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return context;
}
