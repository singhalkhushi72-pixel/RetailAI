// Simple Web Audio API Synthesizer for high-fidelity micro-interactions

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export const setSoundEnabled = (enabled: boolean) => {
  soundEnabled = enabled;
};

export const getSoundEnabled = () => soundEnabled;

const playTone = (freq: number, duration: number, type: OscillatorType = "sine", volume = 0.05) => {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    // Smooth exponentially decay
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context could not be initialized or tone failed:", e);
  }
};

export const playSound = {
  click: () => {
    playTone(720, 0.06, "sine", 0.03);
  },
  addCart: () => {
    playTone(520, 0.08, "triangle", 0.04);
    setTimeout(() => {
      playTone(780, 0.1, "triangle", 0.04);
    }, 70);
  },
  success: () => {
    playTone(440, 0.1, "sine", 0.05);
    setTimeout(() => {
      playTone(660, 0.1, "sine", 0.05);
    }, 100);
    setTimeout(() => {
      playTone(880, 0.18, "sine", 0.06);
    }, 200);
  },
  sync: () => {
    playTone(950, 0.05, "sine", 0.02);
  },
  remove: () => {
    playTone(300, 0.08, "sawtooth", 0.02);
  },
  popup: () => {
    playTone(600, 0.15, "triangle", 0.03);
    setTimeout(() => {
      playTone(900, 0.2, "triangle", 0.03);
    }, 80);
  }
};
