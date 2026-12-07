export function createSynthAudio() {
  let context = null;
  let master = null;

  function ensureContext() {
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!context) {
        context = new AudioCtor();
        master = context.createGain();
        master.gain.value = 0.16;
        master.connect(context.destination);
      }
      if (context.state === "suspended") context.resume().catch(() => {});
      return context;
    } catch {
      return null;
    }
  }

  function tone(frequency, delay, duration, type = "sine", volume = 0.5) {
    const audio = ensureContext();
    if (!audio || !master) return;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  return {
    unlock() { ensureContext(); },
    pluck() {
      tone(523.25, 0, 0.24, "triangle", 0.34);
      tone(783.99, 0.055, 0.2, "sine", 0.18);
    },
    chime() {
      [659.25, 783.99, 1046.5].forEach((note, index) =>
        tone(note, index * 0.09, 0.42, "sine", 0.3));
    },
    thud() { tone(130.81, 0, 0.18, "sine", 0.28); },
    serve() {
      [523.25, 659.25, 783.99, 1046.5].forEach((note, index) =>
        tone(note, index * 0.11, 0.55, "triangle", 0.28));
    },
    purr() {
      const audio = ensureContext();
      if (!audio || !master) return;
      const start = audio.currentTime;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const lfo = audio.createOscillator();
      const lfoGain = audio.createGain();
      oscillator.type = "sawtooth";
      oscillator.frequency.value = 58;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      lfo.frequency.value = 23;
      lfoGain.gain.value = 0.055;
      lfo.connect(lfoGain).connect(gain.gain);
      oscillator.connect(gain).connect(master);
      oscillator.start(start);
      lfo.start(start);
      oscillator.stop(start + 0.9);
      lfo.stop(start + 0.9);
    },
  };
}
