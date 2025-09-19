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
import { Loader2 } from 'lucide-react';
import type { CurrentProblem } from '@/components/math-whiz-client';

interface ChallengeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  problem: CurrentProblem | null;
  onAnswerSubmit: (answer: string) => void;
  isLoading: boolean;
}

export function ChallengeDialog({
  isOpen,
  onClose,
  problem,
  onAnswerSubmit,
  isLoading,
}: ChallengeDialogProps) {
  const [answer, setAnswer] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setAnswer('');
      setTimeout(() => {
        if (!isLoading) {
          inputRef.current?.focus();
        }
      }, 100);
    }
  }, [isOpen, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onAnswerSubmit(answer);
      setAnswer('');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Arcade Challenge</DialogTitle>
          <DialogDescription>
            Answer this question correctly to unlock the Game Arcade!
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <p className="text-center text-lg font-semibold bg-muted p-4 rounded-md">
              {problem?.question}
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                ref={inputRef}
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Your Answer"
                className="text-xl h-14 text-center"
              />
              <Button type="submit" size="lg">
                Unlock Arcade
              </Button>
            </form>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
