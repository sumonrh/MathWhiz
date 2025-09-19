'use client';

import React, { useRef, useState, useEffect } from 'react';
import CanvasDraw from 'react-canvas-draw';
import { Button } from '@/components/ui/button';
import { Eraser } from 'lucide-react';

const DrawingCanvas = () => {
  const canvasRef = useRef<CanvasDraw>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleClear = () => {
    canvasRef.current?.clear();
  };

  return (
    <div className="relative w-full h-full min-h-[280px] border rounded-lg bg-white">
      {isClient && (
        <CanvasDraw
          ref={canvasRef}
          brushRadius={2}
          lazyRadius={0}
          canvasWidth="100%"
          canvasHeight="100%"
          className="w-full h-full"
        />
      )}
      <div className="absolute top-2 right-2">
        <Button
          variant="outline"
          size="icon"
          onClick={handleClear}
          title="Clear Canvas"
        >
          <Eraser className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default DrawingCanvas;
