'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CurrentProblem } from '@/components/math-whiz-client';
import dynamic from 'next/dynamic';
import { Loader } from 'lucide-react';

const DrawingCanvas = dynamic(() => import('./drawing-canvas'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full min-h-[280px] border rounded-lg bg-muted">
      <Loader className="h-8 w-8 animate-spin" />
    </div>
  ),
});

interface PracticeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  problem: CurrentProblem;
  onAnswerSubmit: (answer: string) => void;
}

export function PracticeDialog({
  isOpen,
  onClose,
  problem,
  onAnswerSubmit,
}: PracticeDialogProps) {
  const [answer, setAnswer] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<{ clear: () => void }>(null);

  useEffect(() => {
    if (isOpen) {
      setAnswer('');
      canvasRef.current?.clear();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onAnswerSubmit(answer);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl w-full">
        <DialogHeader>
          <DialogTitle>Let's Try That Again</DialogTitle>
          <DialogDescription>
            You've got this! Use the scratchpad to help you work it out.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="space-y-4">
            <p className="text-center text-lg font-semibold bg-muted p-4 rounded-md h-full flex items-center justify-center">
              {problem.question}
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                ref={inputRef}
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Your new answer"
                className="text-xl h-14 text-center"
              />
              <Button type="submit" size="lg">
                Submit Second Try
              </Button>
            </form>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm text-center text-muted-foreground">Scratchpad</p>
            <DrawingCanvas ref={canvasRef} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Skip and see answer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
