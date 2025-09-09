class SpeechService {
  private synthesis: SpeechSynthesis;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isPaused = false;

  constructor() {
    this.synthesis = window.speechSynthesis;
  }

  speak(text: string, onEnd?: () => void) {
    // Cancel any existing speech
    this.stop();

    this.currentUtterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance.rate = 0.8;
    this.currentUtterance.pitch = 1.1;
    this.currentUtterance.volume = 1.0; // Maximum volume
    this.currentUtterance.lang = 'en-US';

    // Wait for voices to load if not already loaded
    const setVoiceAndSpeak = () => {
      const voices = this.synthesis.getVoices();
      
      // Find the best available voice
      const preferredVoice = voices.find(voice => 
        voice.name.includes('Google') || 
        voice.name.includes('Microsoft') ||
        voice.name.includes('Samantha') ||
        voice.name.includes('Alex') ||
        voice.name.includes('Daniel') ||
        voice.name.includes('Karen') ||
        voice.lang === 'en-US'
      ) || voices.find(voice => voice.default) || voices[0];
      
      if (preferredVoice) {
        this.currentUtterance!.voice = preferredVoice;
      }
    };

    // Check if voices are loaded
    if (this.synthesis.getVoices().length === 0) {
      this.synthesis.addEventListener('voiceschanged', setVoiceAndSpeak, { once: true });
    } else {
      setVoiceAndSpeak();
    }

    this.currentUtterance.onend = () => {
      this.currentUtterance = null;
      this.isPaused = false;
      onEnd?.();
    };

    this.synthesis.speak(this.currentUtterance);
  }

  pause() {
    if (this.synthesis.speaking && !this.isPaused) {
      this.synthesis.pause();
      this.isPaused = true;
    }
  }

  resume() {
    if (this.isPaused) {
      this.synthesis.resume();
      this.isPaused = false;
    }
  }

  stop() {
    this.synthesis.cancel();
    this.currentUtterance = null;
    this.isPaused = false;
  }

  isSpeaking() {
    return this.synthesis.speaking;
  }

  isPausedState() {
    return this.isPaused;
  }
}

export const speechService = new SpeechService();