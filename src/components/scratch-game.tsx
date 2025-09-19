'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Rabbit, Cat, Dog, Bird, Fish, Turtle, Squirrel } from 'lucide-react';

interface ScratchGameProps {
  onGameEnd: () => void;
}

const badgeIcons = [Rabbit, Cat, Dog, Bird, Fish, Turtle, Squirrel];

const ScratchGame = ({ onGameEnd }: ScratchGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScratchedEnough, setIsScratchedEnough] = useState(false);
  const isDrawing = useRef(false);
  const [BadgeIcon, setBadgeIcon] = useState<React.ElementType | null>(null);

  const SCRATCH_RADIUS = 30;
  const SCRATCH_THRESHOLD = 70; // Percentage of canvas to be cleared

  useEffect(() => {
    // Select a random badge icon when the component mounts
    const randomIndex = Math.floor(Math.random() * badgeIcons.length);
    setBadgeIcon(() => badgeIcons[randomIndex]);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let isMounted = true;

    const setupCanvas = () => {
        if (!canvas) return;
        // Set canvas dimensions
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);

        // Fill the canvas with a solid color
        ctx.fillStyle = '#cccccc';
        ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
        ctx.font = '24px "PT Sans"';
        ctx.fillStyle = '#555555';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Scratch Here!', canvas.clientWidth / 2, canvas.clientHeight / 2);

        // Set the composite operation for scratching
        ctx.globalCompositeOperation = 'destination-out';
    };

    setupCanvas();

    const getPos = (e: MouseEvent | TouchEvent) => {
        const rect = canvas.getBoundingClientRect();
        if (e instanceof MouseEvent) {
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        } else if (e.touches && e.touches.length > 0) {
            return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
        }
        return null;
    };

    const scratch = (x: number, y: number) => {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(x, y, SCRATCH_RADIUS, 0, Math.PI * 2, true);
        ctx.fill();
    };
    
    const checkScratchAmount = () => {
        if (!canvas || !ctx) return;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        let transparentPixels = 0;

        for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] === 0) {
                transparentPixels++;
            }
        }

        const totalPixels = (canvas.width * canvas.height) / (window.devicePixelRatio**2);
        const percentage = (transparentPixels / totalPixels) * 100;
        
        if (percentage > SCRATCH_THRESHOLD) {
            if (isMounted && !isScratchedEnough) {
              setIsScratchedEnough(true);
              // Clear the entire canvas to reveal the background
              if (canvas) {
                const revealCtx = canvas.getContext('2d');
                if (revealCtx) {
                  // Reset composite operation to clear properly
                  revealCtx.globalCompositeOperation = 'source-over';
                  revealCtx.clearRect(0, 0, canvas.width, canvas.height);
                }
              }
            }
        }
    };

    const handleStart = (e: MouseEvent | TouchEvent) => {
        e.preventDefault();
        isDrawing.current = true;
        const pos = getPos(e);
        if (pos) {
            scratch(pos.x, pos.y);
        }
    };
    
    const handleMove = (e: MouseEvent | TouchEvent) => {
        e.preventDefault();
        if (!isDrawing.current) return;
        const pos = getPos(e);
        if (pos) {
            scratch(pos.x, pos.y);
        }
    };

    const handleEnd = (e: MouseEvent | TouchEvent) => {
        e.preventDefault();
        isDrawing.current = false;
        // Check on a timeout to allow the last scratch to render
        setTimeout(checkScratchAmount, 100);
    };

    // Add event listeners
    canvas.addEventListener('mousedown', handleStart);
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseup', handleEnd);
    canvas.addEventListener('mouseleave', handleEnd);

    canvas.addEventListener('touchstart', handleStart, { passive: false });
    canvas.addEventListener('touchmove', handleMove, { passive: false });
    canvas.addEventListener('touchend', handleEnd, { passive: false });
    
    const handleResize = () => {
      setupCanvas();
    };
    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
        isMounted = false;
        window.removeEventListener('resize', handleResize);
        if (canvas) {
          canvas.removeEventListener('mousedown', handleStart);
          canvas.removeEventListener('mousemove', handleMove);
          canvas.removeEventListener('mouseup', handleEnd);
          canvas.removeEventListener('mouseleave', handleEnd);

          canvas.removeEventListener('touchstart', handleStart);
          canvas.removeEventListener('touchmove', handleMove);
          canvas.removeEventListener('touchend', handleEnd);
        }
    };
  }, [isScratchedEnough]);


  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Bonus Game: Scratch to Win!</CardTitle>
        <CardDescription>Use your mouse or finger to scratch off the card and reveal your prize.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex flex-col items-center">
        <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden border-2 border-dashed touch-none">
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-yellow-300 to-orange-400 text-white text-center p-4">
                <Trophy className="w-20 h-20 text-yellow-600 drop-shadow-lg" />
                <p className="text-2xl font-bold mt-2">You're a Winner!</p>
                <div className='flex items-center gap-2 mt-4 bg-black/20 p-2 rounded-lg'>
                  {BadgeIcon && <BadgeIcon className="w-8 h-8 text-orange-200" />}
                  <p className='font-semibold'>Math Badge Unlocked!</p>
                </div>
            </div>
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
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
