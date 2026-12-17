import type { StoryMood, VignetteId } from '../data/eventData';

/**
 * Subtle, warm Web Audio API ambient pad (strictly opt-in via user click on Unmute).
 * Gives the Stories Player a serene resort-editorial background atmosphere without
 * relying on fragile external audio streams or claiming to be the copyrighted tracks.
 */
const CHORD_SETS: Record<StoryMood, number[][]> = {
  warm: [
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
  ],
  upbeat: [
    [196.0, 246.94, 293.66, 369.99], // Gmaj7
    [220.0, 277.18, 329.63, 369.99], // A6
    [146.83, 220.0, 277.18, 369.99], // Dmaj7
    [185.0, 220.0, 277.18, 329.63], // F#m7
  ],
  nostalgic: [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ],
  dramatic: [
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [116.54, 174.61, 220.0, 293.66], // Bbmaj7
    [130.81, 196.0, 233.08, 261.63], // C7sus
    [110.0, 164.81, 220.0, 261.63], // Am
  ],
  mystery: [
    [110.0, 164.81, 196.0, 246.94], // Am9
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
    [116.54, 174.61, 220.0, 261.63], // Bbmaj9
    [110.0, 164.81, 207.65, 246.94], // Am(maj9)
  ],
};

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private oscs: OscillatorNode[] = [];
  private timer: number | null = null;
  private mood: StoryMood = 'warm';
  private step = 0;
  private active = false;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 680;
        this.filter.Q.value = 0.7;

        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;

        this.filter.connect(this.master);
        this.master.connect(this.ctx.destination);

        const initial = CHORD_SETS[this.mood][0];
        this.oscs = initial.map((freq, idx) => {
          const osc = this.ctx!.createOscillator();
          const voiceGain = this.ctx!.createGain();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          osc.detune.value = (idx - 1.5) * 3.5;
          voiceGain.gain.value = idx === 0 ? 0.34 : 0.2;
          osc.connect(voiceGain);
          voiceGain.connect(this.filter!);
          osc.start();
          return osc;
        });
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return true;
    } catch {
      return false;
    }
  }

  private applyChord() {
    if (!this.ctx || !this.oscs.length) return;
    const set = CHORD_SETS[this.mood] ?? CHORD_SETS.warm;
    const chord = set[this.step % set.length];
    const now = this.ctx.currentTime;
    this.oscs.forEach((osc, i) => {
      const target = chord[i % chord.length];
      osc.frequency.setTargetAtTime(target, now, 0.35);
    });
    this.step += 1;
  }

  public setMood(mood: StoryMood) {
    if (this.mood === mood) return;
    this.mood = mood;
    this.step = 0;
    if (this.active) {
      this.applyChord();
    }
  }

  /**
   * Unlocks the Web Audio API context synchronously inside a user gesture
   * (required by iOS Safari / mobile browsers) without producing audible sound.
   */
  public unlock() {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        if (!this.ensureContext()) return;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (this.ctx) {
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.ctx.destination);
        src.start(0);
      }
    } catch {
      // Ignore environments without Web Audio support
    }
  }

  private vignetteNodes: Array<{ osc: OscillatorNode; gain: GainNode }> = [];

  /**
   * Plays a crisp, tasteful Web Audio editorial vignette synchronized with
   * Story 18 (fallback podcast chime) or Story 19 (playful dramatic flourish).
   */
  public playVignette(id: VignetteId): number {
    this.stopVignette();
    if (!this.ensureContext() || !this.ctx) return 0;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const scheduleNote = (
      freq: number,
      startOffset: number,
      duration: number,
      peak: number,
      type: OscillatorType = 'triangle'
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peak, now + startOffset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.04);
      const entry = { osc, gain };
      this.vignetteNodes.push(entry);
      osc.onended = () => {
        this.vignetteNodes = this.vignetteNodes.filter((n) => n !== entry);
      };
    };

    if (id === 'oi-gentii') {
      // Warm, welcoming two-syllable rising podcast intro chime ("Oi, gentii!")
      scheduleNote(523.25, 0.02, 0.36, 0.09, 'sine'); // C5
      scheduleNote(659.25, 0.16, 0.42, 0.1, 'triangle'); // E5
      scheduleNote(783.99, 0.32, 0.72, 0.11, 'sine'); // G5
      scheduleNote(1046.5, 0.34, 0.65, 0.045, 'sine'); // C6 shimmer
      return 1150;
    }

    // 'jesus-nazareno': playful theatrical harp flourish + cheeky dramatic chord sting
    const arp = [392.0, 493.88, 587.33, 739.99, 987.77];
    arp.forEach((f, i) => scheduleNote(f, 0.04 + i * 0.065, 0.45, 0.065, 'triangle'));
    // Playful exclamation chord
    scheduleNote(329.63, 0.48, 0.75, 0.08, 'triangle'); // E4
    scheduleNote(415.3, 0.48, 0.75, 0.06, 'sine'); // G#4
    scheduleNote(493.88, 0.48, 0.75, 0.065, 'triangle'); // B4
    scheduleNote(659.25, 0.62, 0.9, 0.085, 'sine'); // E5
    return 1550;
  }

  public stopVignette(fadeMs = 80) {
    if (!this.ctx || !this.vignetteNodes.length) return;
    const now = this.ctx.currentTime;
    const fadeSec = Math.max(0.02, fadeMs / 1000);
    for (const { osc, gain } of this.vignetteNodes) {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
        gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        osc.stop(now + fadeSec + 0.02);
      } catch {
        // Already stopped
      }
    }
    this.vignetteNodes = [];
  }

  public setPlaying(
    shouldPlay: boolean,
    immediate = false,
    options?: { level?: number; fadeMs?: number }
  ) {
    const level = options?.level ?? 0.042;
    const fadeSec = Math.max(0.02, (options?.fadeMs ?? 250) / 1000);
    if (shouldPlay) {
      if (!this.ensureContext() || !this.ctx || !this.master) return;
      this.active = true;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
      this.master.gain.linearRampToValueAtTime(level, now + fadeSec);
      if (this.timer === null) {
        this.applyChord();
        this.timer = window.setInterval(() => this.applyChord(), 3800);
      }
    } else {
      this.active = false;
      if (this.timer !== null) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      if (this.ctx && this.master) {
        const now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        if (immediate) {
          this.master.gain.setValueAtTime(0.0001, now);
        } else {
          this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
          this.master.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        }
      }
    }
  }

  public dispose() {
    this.setPlaying(false);
    if (this.ctx) {
      const ctx = this.ctx;
      this.ctx = null;
      this.master = null;
      this.filter = null;
      this.oscs = [];
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 450);
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
