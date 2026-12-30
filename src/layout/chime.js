let context;

/** Two soft notes, synthesised so there is no audio file to load. */
export function chime() {
  try {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    context.resume();
    [660, 880].forEach((frequency, i) => {
      const start = context.currentTime + i * 0.16;
      const note = context.createOscillator();
      const volume = context.createGain();
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      note.connect(volume).connect(context.destination);
      note.start(start);
      note.stop(start + 0.55);
    });
  } catch {
    // Browsers block sound until the page is clicked; the toast still shows.
  }
}
