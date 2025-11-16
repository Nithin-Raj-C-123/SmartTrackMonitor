// Sound alert utilities using Web Audio API
let audioContext: AudioContext | null = null;

export function initAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

export function playAlertSound(type: "warning" | "critical" | "success" = "warning") {
  const ctx = initAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  // Different frequencies for different alert types
  if (type === "critical") {
    oscillator.frequency.value = 800;
    oscillator.type = "square";
  } else if (type === "warning") {
    oscillator.frequency.value = 600;
    oscillator.type = "sine";
  } else {
    oscillator.frequency.value = 400;
    oscillator.type = "sine";
  }

  gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

  oscillator.start(ctx.currentTime);
  oscillator.stop(ctx.currentTime + 0.5);
}
