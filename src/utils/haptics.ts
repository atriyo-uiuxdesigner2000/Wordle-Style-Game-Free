export type HapticType = 'tap' | 'delete' | 'submit' | 'win' | 'error';

const HAPTIC_PATTERNS: Record<HapticType, number | number[]> = {
  tap: 10,
  delete: 14,
  submit: 20,
  error: [25, 40, 25],
  win: [20, 45, 30, 45, 50],
};

export function triggerHaptic(type: HapticType, enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(HAPTIC_PATTERNS[type]);
  } catch {
    // Ignore unsupported vibration errors in restricted browsers/WebViews
  }
}
