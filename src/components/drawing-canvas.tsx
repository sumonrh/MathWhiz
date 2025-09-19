'use client';

import React, { useRef, useImperativeHandle, forwardRef } from 'react';
import CanvasDraw from 'react-canvas-draw';
import { Button } from '@/components/ui/button';
import { Eraser } from 'lucide-react';

const DrawingCanvas = forwardRef((props, ref) => {
  const canvasRef = useRef<CanvasDraw>(null);

  useImperativeHandle(ref, () => ({
    clear: () => {
      canvasRef.current?.clear();
    },
    getDataURL: () => {
      // This is not used but good to keep for future use
      return canvasRef.current?.getDataURL();
    }
  }));

  return (
    <div className="relative w-full h-full min-h-[280px] border rounded-lg bg-white">
      <CanvasDraw
        ref={canvasRef}
        brushRadius={2}
        lazyRadius={0}
        canvasWidth="100%"
        canvasHeight="100%"
        className="w-full h-full"
      />
      <div className="absolute top-2 right-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => canvasRef.current?.clear()}
          title="Clear Canvas"
        >
          <Eraser className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
});

DrawingCanvas.displayName = 'DrawingCanvas';

export default DrawingCanvas;
