export class PianoAudio {
  voices = new Map();
  volume = 0.65;
  async unlock() {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.volume * 0.22;
      const limiter = this.context.createDynamicsCompressor();
      this.master.connect(limiter).connect(this.context.destination);
    }
    await this.context.resume();
  }
  setVolume(value) {
    this.volume = value;
    if (this.master) this.master.gain.setTargetAtTime(value * 0.22, this.context.currentTime, 0.03);
  }
  play(source, note, level) {
    if (!this.context || this.context.state !== 'running') return;
    const old = this.voices.get(source);
    const now = this.context.currentTime;
    if (old?.note === note) {
      old.gain.gain.setTargetAtTime(level, now, 0.025);
      return;
    }
    this.stop(source);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.009);
    gain.connect(this.master);
    const oscillators = [1, 2, 3, 4, 6].map((harmonic, i) => {
      const oscillator = this.context.createOscillator();
      const envelope = this.context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 261.625565 * 2 ** (note / 12) * harmonic;
      const amplitude = [0.65, 0.24, 0.1, 0.05, 0.02][i];
      envelope.gain.setValueAtTime(amplitude, now);
      envelope.gain.exponentialRampToValueAtTime(amplitude * 0.18, now + 1.8 / Math.sqrt(harmonic));
      oscillator.connect(envelope).connect(gain);
      oscillator.start();
      return { oscillator, envelope };
    });
    this.voices.set(source, { note, gain, oscillators });
  }
  stop(source) {
    const voice = this.voices.get(source);
    if (!voice) return;
    const now = this.context.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, 0.065);
    for (const { oscillator } of voice.oscillators) oscillator.stop(now + 0.4);
    voice.oscillators[0].oscillator.onended = () => {
      voice.gain.disconnect();
      for (const { oscillator, envelope } of voice.oscillators) {
        oscillator.disconnect(); envelope.disconnect();
      }
    };
    this.voices.delete(source);
  }
}
