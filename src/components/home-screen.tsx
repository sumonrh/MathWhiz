'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { ProblemType } from '@/components/math-whiz-client';
import { BookText, Divide, Gamepad2, Minus, Plus, Sparkles, X, Clock, Zap } from 'lucide-react';
import ParentalControls from './parental-controls';
import { cn } from '@/lib/utils';

interface HomeScreenProps {
  onStartGame: (problemType: ProblemType, difficulty: number) => void;
  onGoToArcade: (difficulty: number) => void;
  onSetTimer: (minutes: number) => void;
  sessionTimeLeft: number;
  arcadeTimeAvailable: number;
}

export default function HomeScreen({ onStartGame, onGoToArcade, onSetTimer, sessionTimeLeft, arcadeTimeAvailable }: HomeScreenProps) {
  const [difficulty, setDifficulty] = useState(4); // Default to Grade 4

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getDifficultyLabel = (val: number) => {
    if (val === 0) return 'K';
    return `G${val}`;
  };

  const getFullDifficultyLabel = (val: number) => {
    if (val === 0) return 'Kindergarten';
    return `Grade ${val}`;
  };

  return (
    <Card className="glass w-full border-none animate-in fade-in-50 zoom-in-95 overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient" />
      <CardHeader className="space-y-6">
        <div className="flex flex-col space-y-2">
          <div className="flex items-center gap-2">
             <span className="inline-flex items-center rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent uppercase tracking-wider border border-accent/20">
               Hi!
             </span>
          </div>
          <CardTitle className="font-headline text-3xl">Ready for a Challenge?</CardTitle>
          <CardDescription className="text-base">Choose your math level and starting playing!</CardDescription>
        </div>
        
        <div className='grid grid-cols-2 gap-4'>
            {sessionTimeLeft > 0 && (
              <div className="flex items-center gap-3 bg-primary/10 dark:bg-primary/20 p-3 rounded-2xl border border-primary/20 transition-all hover:scale-105">
                <div className="bg-primary text-primary-foreground p-2 rounded-xl">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Session</p>
                    <p className="font-mono font-bold text-lg">{formatTime(sessionTimeLeft)}</p>
                </div>
              </div>
            )}
            <div className={cn(
              "flex items-center gap-3 p-3 rounded-2xl border transition-all hover:scale-105",
              arcadeTimeAvailable > 0 
                ? "bg-green-500/10 dark:bg-green-500/20 border-green-500/20" 
                : "bg-muted border-muted-foreground/10"
            )}>
              <div className={cn(
                "p-2 rounded-xl",
                arcadeTimeAvailable > 0 ? "bg-green-500 text-white" : "bg-muted-foreground/20"
              )}>
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Arcade</p>
                  <p className="font-mono font-bold text-lg">{formatTime(arcadeTimeAvailable)}</p>
              </div>
            </div>
        </div>

        <div className="flex items-center gap-3 p-4 rounded-2xl bg-accent/10 border border-accent/20 animate-pulse-subtle">
            <div className="bg-accent text-accent-foreground p-2 rounded-xl shadow-lg shadow-accent/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium leading-tight">
              Get <span className="font-bold text-accent">60+</span> correct to unlock special bonus games!
            </p>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8">
        <div className="space-y-6 px-2">
            <div className="flex justify-between items-end">
                 <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <Zap className="w-5 h-5 text-primary" />
                       <Label className="text-lg font-bold">Difficulty:</Label>
                    </div>
                    <p className="text-xs text-muted-foreground font-bold">Slide <span className="text-accent uppercase">Grades</span> level</p>
                 </div>
                 <div className="text-xl font-black text-primary bg-primary/10 w-14 h-12 rounded-2xl flex items-center justify-center border-2 border-primary/20 shadow-inner">
                   {getDifficultyLabel(difficulty)}
                 </div>
            </div>
            <Slider 
                min={0} 
                max={12} 
                step={1} 
                value={[difficulty]} 
                onValueChange={(value) => setDifficulty(value[0])}
                className="py-4"
            />
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 px-1">
                <span>Kindergarten</span>
                <span>Grade 12</span>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
                variant="outline"
                className="group relative h-auto py-8 flex-col gap-4 border-2 hover:border-primary hover:bg-primary/5 transition-all overflow-hidden"
                onClick={() => onStartGame('number', difficulty)}
            >
                <div className="bg-primary/10 text-primary p-4 rounded-2xl group-hover:scale-110 transition-transform">
                  <div className='flex gap-1'>
                      <Plus className="w-6 h-6" /> <Minus className="w-6 h-6" />
                  </div>
                  <div className='flex gap-1 -mt-2'>
                      <X className="w-6 h-6" /> <Divide className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold">Number Blitz</p>
                  <p className="text-xs text-muted-foreground">Quick math operations</p>
                </div>
            </Button>
            <Button
                variant="outline"
                className="group relative h-auto py-8 flex-col gap-4 border-2 hover:border-accent hover:bg-accent/5 transition-all overflow-hidden"
                onClick={() => onStartGame('word', difficulty)}
            >
                <div className="bg-accent/10 text-accent p-4 rounded-2xl group-hover:scale-110 transition-transform">
                  <BookText className="w-10 h-10" />
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold">Word Quest</p>
                  <p className="text-xs text-muted-foreground">Story-based problems</p>
                </div>
            </Button>
        </div>
      </CardContent>

      <CardFooter className="flex-col gap-4 p-8">
        <Button 
          onClick={() => onGoToArcade(difficulty)} 
          className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/20 hover:-translate-y-1 active:translate-y-0 transition-all" 
          size="lg"
        >
          <Gamepad2 className="mr-3 h-6 w-6" />
          Enter Game Arcade
        </Button>
        <ParentalControls onSetTimer={onSetTimer} />
      </CardFooter>
      
      <style jsx global>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 3s ease-in-out infinite;
        }
      `}</style>
    </Card>
  );
}
