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
import { Sparkles, ArrowRight, Lightbulb } from 'lucide-react';
import type { CurrentProblem } from '@/components/math-whiz-client';
import DrawingCanvas from './drawing-canvas';

interface PracticeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  problem: CurrentProblem;
  onAnswerSubmit: (answer: string) => void;
  showExplanation: boolean;
  setShowExplanation: (show: boolean) => void;
}

export function PracticeDialog({
  isOpen,
  onClose,
  problem,
  onAnswerSubmit,
  showExplanation,
  setShowExplanation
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
      <DialogContent className="sm:max-w-4xl w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {showExplanation ? (
              <><Lightbulb className="w-6 h-6 text-yellow-500" /> Explanation</>
            ) : (
              <><Sparkles className="w-6 h-6 text-primary" /> Let's Try That Again</>
            )}
          </DialogTitle>
          <DialogDescription>
            {showExplanation 
              ? "Here's how to work through this problem."
              : "You've got this! Use the scratchpad to help you work it out."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          {/* Left Column: Problem & Input or Explanation */}
          <div className="space-y-4 flex flex-col h-full">
            <div className="bg-muted p-6 rounded-2xl flex-1 flex items-center justify-center text-lg font-medium shadow-inner border-2 border-primary/5 italic">
              "{problem.question}"
            </div>
            
            {!showExplanation ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Input
                  ref={inputRef}
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Your new answer"
                  className="text-2xl h-16 text-center rounded-xl border-primary/20 focus-visible:ring-primary shadow-sm"
                />
                <Button type="submit" size="lg" className="h-14 text-lg rounded-xl shadow-lg shadow-primary/10">
                  Submit Second Try
                </Button>
              </form>
            ) : (
              <div className="bg-primary/5 p-6 rounded-2xl border-2 border-primary/10 space-y-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="space-y-2">
                   <p className="text-sm font-bold uppercase tracking-widest text-primary/60">Correct Answer</p>
                   <p className="text-4xl font-black text-primary">{problem.answer}</p>
                </div>
                <div className="h-px bg-primary/10 w-full" />
                <div className="text-base leading-relaxed text-foreground/80 font-medium">
                  {problem.breakdown}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Scratchpad or Action */}
          <div className="flex flex-col gap-2">
            {!showExplanation ? (
              <>
                <p className="text-sm font-bold text-center text-muted-foreground uppercase tracking-wider">Scratchpad</p>
                <div className="flex-1 rounded-2xl overflow-hidden border-2 border-dashed border-primary/20 bg-background shadow-inner">
                  <DrawingCanvas />
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-6 bg-accent/5 rounded-2xl border-2 border-accent/10">
                <div className="bg-accent text-accent-foreground p-6 rounded-full shadow-xl shadow-accent/20">
                  <Sparkles className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold">Great learning!</h3>
                  <p className="text-muted-foreground">Understanding the solution is just as important as getting it right.</p>
                </div>
                <Button onClick={onClose} size="lg" className="w-full h-16 text-xl font-bold rounded-2xl bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg shadow-accent/20">
                  Got it! Next Problem
                  <ArrowRight className="ml-2 w-6 h-6" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="sm:justify-start">
          {!showExplanation && (
            <Button variant="ghost" onClick={() => setShowExplanation(true)} className="text-muted-foreground hover:text-primary transition-colors">
              Skip and see answer
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}