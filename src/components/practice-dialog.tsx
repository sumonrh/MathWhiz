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

  useEffect(() => {
    if (isOpen) {
      setAnswer('');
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
      <DialogContent className="sm:max-w-md w-full">
        <DialogHeader>
          <DialogTitle>Let's Try That Again</DialogTitle>
          <DialogDescription>
            You've got this! Take another shot.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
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
                <Button type="submit" size="lg">Submit Second Try</Button>
            </form>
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
