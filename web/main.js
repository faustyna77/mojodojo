import './style.css';
import { createPiano } from './scene.js';
import { PianoAudio } from './audio.js';
import { ELECTRODES, GPIOS, NOTES, SHORTCUTS, LineBuffer, touchLevel } from './protocol.js';

const audio = new PianoAudio();
const active = new Map();
const pointers = new Set();
const drags = new Map();
const status = document.querySelector('#serial-status');
const connect = document.querySelector('#connect');
const meters = document.querySelector('#meters');
let piano;
let threshold = 500;
let port, reader, readTask;
let lastFrame = 0, lastRaw = 0, rawValues = null;

ELECTRODES.forEach((note, i) => {
  const meter = document.createElement('div');
  meter.className = 'meter';
  meter.innerHTML = `<span>GPIO ${GPIOS[i]}</span><strong>${NOTES[note]}</strong><div><i></i></div><output>0%</output>`;
  meters.append(meter);
});
const meterElements = [...meters.children];
const buttons = NOTES.map((note, index) => {
  const button = document.createElement('button');
  button.className = `note-button ${note.includes('♯') ? 'black' : ''}`;
  button.textContent = note;
  button.ariaLabel = `Zagraj ${note}, klawisz ${SHORTCUTS[index].toUpperCase()}`;
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); button.setPointerCapture(event.pointerId);
    pointers.add(event.pointerId);
    void press(`pointer:${event.pointerId}`, index, event.pointerType === 'pen' ? event.pressure : 0.65);
  });
  document.querySelector('#note-buttons').append(button);
  return button;
});

function redraw() {
  const levels = new Map();
  for (const { note, level } of active.values()) levels.set(note, Math.max(levels.get(note) || 0, level));
  piano?.update(levels);
  buttons.forEach((button, i) => button.classList.toggle('active', levels.has(i)));
  document.querySelector('#current-note').textContent = levels.size ? [...levels.keys()].sort((a, b) => a - b).map(n => NOTES[n]).join(' · ') : 'Zagraj pierwszy dźwięk';
}
function release(source) {
  active.delete(source); audio.stop(source); redraw();
}
async function press(source, note, level) {
  if (document.hidden) return;
  const state = { note, level };
  active.set(source, state); redraw();
  try {
    await audio.unlock();
    if (active.get(source) === state) audio.play(source, note, level);
  } catch {
    release(source);
    status.textContent = 'Nie udało się włączyć dźwięku. Sprawdź ustawienia przeglądarki.';
  }
}
function releaseAll() {
  for (const source of [...active.keys()]) release(source);
  pointers.clear();
}
try {
  piano = createPiano(document.querySelector('#stage'));
  piano.canvas.addEventListener('pointerdown', event => {
    event.preventDefault(); piano.canvas.setPointerCapture(event.pointerId);
    const hit = piano.hit(event);
    if (!hit) { drags.set(event.pointerId, event); return; }
    pointers.add(event.pointerId);
    void press(`pointer:${event.pointerId}`, hit.note, event.pointerType === 'pen' ? Math.max(0.08, event.pressure) : hit.level);
  });
  piano.canvas.addEventListener('pointermove', event => {
    const last = drags.get(event.pointerId);
    if (last) {
      piano.rotate(event.clientX - last.clientX, event.clientY - last.clientY);
      drags.set(event.pointerId, event);
      return;
    }
    if (!pointers.has(event.pointerId)) return;
    const hit = piano.hit(event);
    if (hit) void press(`pointer:${event.pointerId}`, hit.note, event.pointerType === 'pen' ? Math.max(0.08, event.pressure) : hit.level);
    else release(`pointer:${event.pointerId}`);
  });
} catch (error) {
  document.querySelector('#graphics-error').hidden = false;
  console.error('Piano renderer:', error);
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  window.addEventListener(type, event => { pointers.delete(event.pointerId); drags.delete(event.pointerId); release(`pointer:${event.pointerId}`); });
}
window.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || /INPUT|BUTTON|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  const note = SHORTCUTS.indexOf(event.key.toLowerCase());
  if (note >= 0) { event.preventDefault(); void press(`key:${event.code}`, note, 0.65); }
});
window.addEventListener('keyup', event => release(`key:${event.code}`));
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
document.querySelector('#volume').addEventListener('input', event => {
  audio.setVolume(Number(event.target.value) / 100);
  document.querySelector('#volume-value').value = `${event.target.value}%`;
});
document.querySelector('#threshold').addEventListener('input', event => {
  threshold = Number(event.target.value);
  document.querySelector('#threshold-value').value = threshold;
});

function silenceElectrodes() {
  ELECTRODES.forEach((_, i) => {
    release(`esp:${i}`);
    meterElements[i].querySelector('i').style.width = '0%';
    meterElements[i].querySelector('output').value = '0%';
  });
}
function applyFrame(frame) {
  lastFrame = performance.now();
  if (frame.type === 'raw') { rawValues = frame.values; lastRaw = lastFrame; }
  const useRaw = rawValues && lastFrame - lastRaw < 300;
  const levels = useRaw ? rawValues.map(value => touchLevel(value, threshold)) : frame.values.map(value => value ? 0.65 : 0);
  ELECTRODES.forEach((note, i) => {
    const level = levels[i];
    const source = `esp:${i}`;
    if (level && !document.hidden) void press(source, note, level);
    else release(source);
    const percent = `${Math.round(level * 100)}%`;
    meterElements[i].querySelector('i').style.width = percent;
    meterElements[i].querySelector('output').value = percent;
  });
  status.textContent = useRaw ? 'ESP32 połączone · dynamika dotyku aktywna' : 'ESP32 połączone · tryb włącz / wyłącz';
}
async function readSerial(connectedPort) {
  const buffer = new LineBuffer();
  const decoder = new TextDecoder();
  try {
    reader = connectedPort.readable.getReader();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      for (const frame of buffer.push(decoder.decode(value, { stream: true }))) applyFrame(frame);
    }
  } catch (error) {
    status.textContent = `Przerwano połączenie: ${error.message}`;
  } finally {
    reader?.releaseLock(); reader = null;
    silenceElectrodes(); rawValues = null; lastFrame = 0; lastRaw = 0;
    try { await connectedPort.close(); } catch { /* Device may already be unplugged. */ }
    port = null; connect.textContent = 'Podłącz ESP32 ↗'; connect.disabled = false;
    if (!status.textContent.startsWith('Przerwano')) status.textContent = 'ESP32 rozłączone. Możesz grać na ekranie.';
  }
}
connect.addEventListener('click', async () => {
  connect.disabled = true;
  try {
    if (port) {
      await reader?.cancel();
      await readTask;
      return;
    }
    // Request the device directly within the click's user activation.
    const selected = await navigator.serial.requestPort();
    await audio.unlock();
    await selected.open({ baudRate: 115200 });
    port = selected;
    status.textContent = 'Połączono. Czekam na pomiary ESP32…';
    connect.textContent = 'Rozłącz ESP32';
    readTask = readSerial(selected);
  } catch (error) {
    status.textContent = error.name === 'NotFoundError' ? 'Nie wybrano urządzenia. Możesz grać na ekranie.' : `Nie udało się połączyć: ${error.message}`;
  } finally { connect.disabled = false; }
});
if (!('serial' in navigator) || !window.isSecureContext) {
  connect.disabled = true;
  status.textContent = 'ESP32 wymaga Chrome lub Edge na komputerze oraz localhost lub HTTPS. Gra na ekranie działa bez płytki.';
}
setInterval(() => {
  if (port && lastFrame && performance.now() - lastFrame > 600) {
    silenceElectrodes(); lastFrame = 0;
    status.textContent = 'Brak pomiarów ESP32 — dźwięk wyciszony.';
  }
}, 100);
