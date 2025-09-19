'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy } from 'lucide-react';

interface ScratchGameProps {
  onGameEnd: () => void;
}

const ScratchGame = ({ onGameEnd }: ScratchGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratchedEnough, setIsScratchedEnough] = useState(false);
  const isDrawing = useRef(false);

  const SCRATCH_RADIUS = 30;
  const SCRATCH_THRESHOLD = 70; // Percentage of canvas to be cleared

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill the canvas with a solid color
    ctx.fillStyle = '#cccccc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '24px "PT Sans"';
    ctx.fillStyle = '#555555';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch Here!', canvas.width / 2, canvas.height / 2);

    ctx.globalCompositeOperation = 'destination-out';
  }, []);
  
  const getPos = (canvas: HTMLCanvasElement, e: MouseEvent | TouchEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (e instanceof MouseEvent) {
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    } else {
        return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
  }

  const scratch = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.beginPath();
    ctx.arc(x, y, SCRATCH_RADIUS, 0, Math.PI * 2, true);
    ctx.fill();
  };
  
  const checkScratchAmount = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparentPixels = 0;
    
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) {
        transparentPixels++;
      }
    }
    
    const totalPixels = canvas.width * canvas.height;
    const percentage = (transparentPixels / totalPixels) * 100;
    
    if (percentage > SCRATCH_THRESHOLD) {
      setIsScratchedEnough(true);
      // Clear the rest of the canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(canvas, e.nativeEvent);
    scratch(ctx, pos.x, pos.y);
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(canvas, e.nativeEvent);
    scratch(ctx, pos.x, pos.y);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    checkScratchAmount();
  };


  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Bonus Game: Scratch to Win!</CardTitle>
        <CardDescription>Use your mouse or finger to scratch off the card and reveal your prize.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex flex-col items-center">
        <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden border-2 border-dashed">
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-yellow-300 to-orange-400">
                <Trophy className="w-24 h-24 text-yellow-600" />
                <p className="text-2xl font-bold text-white mt-2">You're a Winner!</p>
            </div>
            <canvas
              ref={canvasRef}
              width="448"
              height="252"
              className="absolute inset-0 w-full h-full cursor-pointer"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleMouseDown}
              onTouchMove={handleMouseMove}
              onTouchEnd={handleMouseUp}
            />
        </div>
        <div className='pt-4'>
            <Button onClick={onGameEnd} disabled={!isScratchedEnough}>Back to Home</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScratchGame;
