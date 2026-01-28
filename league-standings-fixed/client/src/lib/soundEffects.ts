/**
 * Sound Effects Manager using Web Audio API
 * Creates different sound effects for various actions
 */

class SoundEffects {
  private audioContext: AudioContext | null = null;
  private isMuted = false;
  private isInitialized = false;

  constructor() {
    // Try to initialize on page load
    this.tryInitialize();
  }

  private tryInitialize() {
    if (typeof window !== 'undefined' && !this.isInitialized) {
      try {
        const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioContext = new AudioContextClass();
          this.isInitialized = true;
          
          // Resume audio context if suspended
          if (this.audioContext && this.audioContext.state === 'suspended') {
            (this.audioContext as AudioContext).resume().catch((e: any) => console.warn('Could not resume audio context:', e));
          }
        }
      } catch (e) {
        console.warn('Web Audio API not supported:', e);
      }
    }
  }

  public ensureInitialized() {
    if (!this.isInitialized) {
      this.tryInitialize();
    }
    
    // Resume if suspended
    if (this.audioContext && this.audioContext.state === 'suspended') {
      (this.audioContext as AudioContext).resume().catch((e: any) => console.warn('Could not resume audio context:', e));
    }
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) {
    if (!this.audioContext || this.isMuted) return;

    try {
      const now = this.audioContext.currentTime;
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.type = type;
      oscillator.frequency.value = frequency;

      gainNode.gain.setValueAtTime(volume, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

      oscillator.start(now);
      oscillator.stop(now + duration);
    } catch (e) {
      console.warn('Error playing tone:', e);
    }
  }

  private playComplexSound(frequencies: number[], durations: number[], type: OscillatorType = 'sine', volume: number = 0.3) {
    if (!this.audioContext || this.isMuted) return;

    try {
      let currentTime = this.audioContext.currentTime;

      frequencies.forEach((freq, index) => {
        const duration = durations[index] || 0.1;
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext!.destination);

        oscillator.type = type;
        oscillator.frequency.value = freq;

        gainNode.gain.setValueAtTime(volume, currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + duration);

        oscillator.start(currentTime);
        oscillator.stop(currentTime + duration);

        currentTime += duration;
      });
    } catch (e) {
      console.warn('Error playing complex sound:', e);
    }
  }

  // Success sound - for adding players
  playSuccess() {
    this.ensureInitialized();
    this.playComplexSound([523.25, 659.25, 783.99], [0.1, 0.1, 0.2], 'sine', 0.3);
  }

  // Click sound - for buttons
  playClick() {
    this.ensureInitialized();
    this.playTone(800, 0.05, 'square', 0.2);
  }

  // Edit sound - for editing players
  playEdit() {
    this.ensureInitialized();
    this.playComplexSound([440, 550], [0.08, 0.12], 'sine', 0.25);
  }

  // Delete sound - for deleting players
  playDelete() {
    this.ensureInitialized();
    this.playComplexSound([300, 250, 200], [0.1, 0.1, 0.15], 'sine', 0.3);
  }

  // Points sound - for entering points
  playPoints() {
    this.ensureInitialized();
    this.playTone(600, 0.08, 'sine', 0.2);
  }

  // Round advance sound - for moving to next round
  playRoundAdvance() {
    this.ensureInitialized();
    this.playComplexSound([523.25, 659.25, 783.99, 1046.5], [0.1, 0.1, 0.1, 0.2], 'sine', 0.35);
  }

  // Error sound - for errors
  playError() {
    this.ensureInitialized();
    this.playComplexSound([200, 150], [0.15, 0.2], 'sine', 0.3);
  }

  // Toggle mute
  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  // Set mute state
  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  // Get mute state
  getMuted() {
    return this.isMuted;
  }
}

// Create singleton instance
export const soundEffects = new SoundEffects();
