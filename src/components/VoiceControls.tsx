import { Button } from '@/components/ui/button';
import { Play, Pause, Square } from 'lucide-react';

interface VoiceControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}

export function VoiceControls({ 
  isPlaying, 
  isPaused, 
  onPlay, 
  onPause, 
  onStop 
}: VoiceControlsProps) {
  return (
    <div className="flex items-center justify-center space-x-4 p-6 bg-card rounded-lg border border-border shadow-soft">
      {!isPlaying && !isPaused ? (
        <Button
          variant="voice"
          size="lg"
          onClick={onPlay}
        >
          <Play className="h-5 w-5" />
          Play
        </Button>
      ) : (
        <>
          <Button
            variant="voice"
            size="lg"
            onClick={isPaused ? onPlay : onPause}
          >
            {isPaused ? (
              <>
                <Play className="h-5 w-5" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-5 w-5" />
                Pause
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={onStop}
          >
            <Square className="h-4 w-4" />
            Stop
          </Button>
        </>
      )}
    </div>
  );
}