import { Platform } from 'react-native';

// Web: synthesise a pleasant 3-note chime using the Web Audio API (no file needed)
function playWebChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();

    // C5 → E5 → G5 staggered by 90 ms — a crisp major-triad ding
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.value = freq;

      const t = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);

      osc.start(t);
      osc.stop(t + 0.9);
    });
  } catch {}
}

// Native: play a real mp3 via expo-av if the file exists
let currentSound = null;
async function playNativeChime() {
  try {
    const { Audio } = await import('expo-av');
    if (currentSound) {
      await currentSound.unloadAsync();
      currentSound = null;
    }
    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/sounds/chime.mp3'),
      { shouldPlay: true }
    );
    currentSound = sound;
    sound.setOnPlaybackStatusUpdate(status => {
      if (status.didJustFinish) {
        sound.unloadAsync();
        currentSound = null;
      }
    });
  } catch {}
}

export async function initAudio() {
  if (Platform.OS === 'web') return;
  try {
    const { Audio } = await import('expo-av');
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: false });
  } catch {}
}

export function playChime() {
  if (Platform.OS === 'web') {
    playWebChime();
  } else {
    playNativeChime();
  }
}
