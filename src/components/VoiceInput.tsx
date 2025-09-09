import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { voiceRecognition } from '@/lib/voice-recognition';
import { useToast } from '@/hooks/use-toast';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export function VoiceInput({ onTranscript, disabled }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!voiceRecognition.isSupported()) {
      toast({
        title: "Voice recognition not supported",
        description: "Please use text input instead",
        variant: "destructive",
      });
    }
  }, [toast]);

  const toggleListening = () => {
    if (!voiceRecognition.isSupported()) {
      toast({
        title: "Voice recognition not available",
        description: "Please use text input instead",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      voiceRecognition.stopListening();
      setIsListening(false);
    } else {
      voiceRecognition.startListening(
        (text) => {
          onTranscript(text);
          setIsListening(false);
        },
        (error) => {
          toast({
            title: "Voice recognition error",
            description: error,
            variant: "destructive",
          });
          setIsListening(false);
        }
      );
      setIsListening(true);
    }
  };

  return (
    <Button
      variant="voice"
      size="icon"
      onClick={toggleListening}
      disabled={disabled || !voiceRecognition.isSupported()}
      className={`relative ${isListening ? 'animate-pulse' : ''}`}
    >
      {isListening ? (
        <>
          <MicOff className="h-5 w-5" />
          <div className="absolute inset-0 rounded-full bg-accent animate-ping opacity-75" />
        </>
      ) : (
        <Mic className="h-5 w-5" />
      )}
    </Button>
  );
}