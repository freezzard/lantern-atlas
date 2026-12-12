// Procedural WebAudio chimes, no audio files.
// A soft pentatonic pluck marks each sigil, a low bell warns at
// the locked gate, and a small arpeggio celebrates the exit. The
// context only opens after a real gesture, as browsers require.
export function createAtlasAudio() {
  let context = null;
  let master = null;
  const ensureContext = () => {
    const ready = context && context.state !== 'closed';
    if (!ready) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      context = AudioCtor ? new AudioCtor() : null;
      master = context ? context.createGain() : null;
      if (master) {
        master.gain.value = 0.16;
        master.connect(context.destination);
      }
    }
    if (context && context.state === 'suspended') {
      context.resume();
    }
    return context;
  };
  const pluck = (frequency, delay, length, gainValue) => {
    const audio = ensureContext();
    if (audio && master) {
      const startAt = audio.currentTime + delay;
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, startAt);
      envelope.gain.setValueAtTime(0.0001, startAt);
      envelope.gain.exponentialRampToValueAtTime(gainValue, startAt + 0.02);
      envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + length);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(startAt);
      oscillator.stop(startAt + length + 0.05);
    }
  };
  const sigilChime = (heldCount) => {
    const scale = [523.25, 659.25, 783.99];
    pluck(scale[Math.min(2, heldCount - 1)], 0, 0.55, 0.5);
    pluck(scale[Math.min(2, heldCount - 1)] * 2, 0.07, 0.4, 0.18);
  };
  const gateBell = () => {
    pluck(196, 0, 0.7, 0.4);
    pluck(147, 0.1, 0.8, 0.3);
  };
  const winArpeggio = () => {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
      pluck(note, index * 0.11, 0.7, 0.42);
    });
  };
  const stepTick = () => {
    pluck(880, 0, 0.06, 0.035);
  };
  return { ensureContext, sigilChime, gateBell, winArpeggio, stepTick };
}
