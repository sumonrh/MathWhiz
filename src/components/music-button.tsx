'use client';

import { Music, Music2 } from 'lucide-react';
import { Button } from './ui/button';
import { useMusic } from '@/context/music-context';

export default function MusicButton() {
  const { isPlaying, togglePlay } = useMusic();

  return (
    <Button variant="outline" size="icon" onClick={togglePlay}>
      {isPlaying ? <Music className="h-4 w-4" /> : <Music2 className="h-4 w-4" />}
      <span className="sr-only">Toggle Music</span>
    </Button>
  );
}
