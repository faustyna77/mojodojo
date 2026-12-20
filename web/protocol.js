export const ELECTRODES = [0, 2, 4, 5, 7, 9];
export const GPIOS = [4, 13, 14, 27, 32, 33];
export const NOTES = ['C4', 'C♯4', 'D4', 'D♯4', 'E4', 'F4', 'F♯4', 'G4', 'G♯4', 'A4', 'A♯4', 'B4', 'C5'];
export const SHORTCUTS = ['a', 'w', 's', 'e', 'd', 'f', 't', 'g', 'y', 'h', 'u', 'j', 'k'];

export function parseFrame(line) {
  const raw = line.startsWith('RAW:');
  if (!raw && !line.startsWith('T,')) return null;
  const parts = line.slice(raw ? 4 : 2).trim().split(',').map(s => s.trim());
  if (parts.length !== 6 || parts.some(s => !/^\d+$/.test(s))) return null;
  const values = parts.map(Number);
  if (values.some(n => !Number.isSafeInteger(n) || n > (raw ? 4294967295 : 1))) return null;
  return { type: raw ? 'raw' : 'touch', values };
}

export function touchLevel(raw, threshold = 500) {
  // ESP32 V1: a stronger capacitive signal produces a lower reading.
  if (raw >= threshold || raw < 0) return 0;
  return Math.max(0.08, Math.min(1, (threshold - raw) / threshold));
}

export class LineBuffer {
  pending = '';
  push(chunk) {
    this.pending += chunk;
    const lines = this.pending.split('\n');
    this.pending = lines.pop();
    if (this.pending.length > 4096) this.pending = '';
    return lines.map(line => parseFrame(line.trim())).filter(Boolean);
  }
}
