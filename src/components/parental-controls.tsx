'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Shield } from 'lucide-react';

interface ParentalControlsProps {
  onSetTimer: (minutes: number) => void;
}

export default function ParentalControls({ onSetTimer }: ParentalControlsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState(30);

  const handleSetTimer = () => {
    onSetTimer(time);
    setIsOpen(false);
  };

  const handleDisableTimer = () => {
    onSetTimer(0);
    setIsOpen(false);
  }

  return (
    <>
      <Button variant="ghost" onClick={() => setIsOpen(true)} className="w-full text-muted-foreground">
        <Shield className="mr-2 h-4 w-4" />
        Parental Controls
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Parental Controls</DialogTitle>
            <DialogDescription>
              Set a time limit for the app session. When the time is up, a break screen will be shown.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-6">
            <div className="flex justify-between items-center">
              <Label htmlFor="time-slider" className="text-lg">
                Time Limit
              </Label>
              <span className="text-lg font-bold text-primary w-20 h-8 rounded-md border-2 border-primary flex items-center justify-center">
                {time} min
              </span>
            </div>
            <Slider
              id="time-slider"
              min={5}
              max={120}
              step={5}
              value={[time]}
              onValueChange={(value) => setTime(value[0])}
            />
             <div className="flex justify-between text-sm text-muted-foreground">
                <span>5 minutes</span>
                <span>2 hours</span>
            </div>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button variant="destructive" onClick={handleDisableTimer}>Disable Timer</Button>
            <div className="flex gap-2">
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleSetTimer}>Set Timer</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
