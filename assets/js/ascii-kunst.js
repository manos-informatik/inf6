const byId = id => document.getElementById(id);
const samples = [...document.querySelectorAll('.sample-btn')];
const upload = byId('imageUpload');
const linkDialog = byId('linkDialog');
const sourceMessage = byId('sourceMessage');
const statusBox = byId('statusBox');
const output = byId('asciiOutput');
const canvas = byId('imageCanvas');
const context = canvas.getContext('2d', { willReadFrequently: true });
const sets = { classic: ' .:-=+*#%@', blocks: ' ░▒▓█', binary: ' 01', dots: ' .,:;ox#@' };
const controls = ['widthRange', 'brightnessRange', 'contrastRange', 'charsetSelect', 'invertToggle'].map(byId);
const [width, brightness, contrast, charset, invert] = controls;
const storageKey = courseStorage['ascii-kunst'];
let sample = 0;
let image = null;
let request = 0;
let linkRequest;
const zoom = byId('zoomBtn');

function persist() {
  // Eigene Bilder und URLs bleiben nur bis zum Verlassen der Seite im Speicher.
  Kurs.save(storageKey, {
    sample, width: width.valueAsNumber, brightness: brightness.valueAsNumber,
    contrast: contrast.valueAsNumber, charset: charset.value, invert: invert.checked
  });
}

function fitOutput() {
  if (!image) return;
  const size = Math.min(output.clientWidth / (.601 * canvas.width), output.clientHeight / (1.1 * canvas.height));
  const enlarged = zoom.getAttribute('aria-pressed') === 'true';
  output.style.fontSize = (enlarged ? Math.max(14, size * 1.8) : Math.max(3, size - .06)) + 'px';
  output.scrollLeft = (output.scrollWidth - output.clientWidth) / 2;
  output.scrollTop = (output.scrollHeight - output.clientHeight) / 2;
}

function render() {
  byId('widthValue').textContent = width.value + ' Zeichen';
  byId('brightnessValue').textContent = brightness.value;
  byId('contrastValue').textContent = contrast.value + ' %';
  Kurs.feedback(statusBox, '');
  if (!image) return;
  const chars = sets[charset.value];
  const cols = width.valueAsNumber;
  // Ein Zeichen ist ungefähr 0,55-mal so breit wie hoch.
  const rows = Math.min(2048, Math.max(1, Math.round(cols * image.naturalHeight / image.naturalWidth * .55)));
  canvas.width = cols;
  canvas.height = rows;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, cols, rows);
  const pixels = context.getImageData(0, 0, cols, rows).data;
  const lines = [];
  const offset = brightness.valueAsNumber;
  const factor = contrast.valueAsNumber / 100;
  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      const i = 4 * (y * cols + x);
      const gray = .299 * pixels[i] + .587 * pixels[i + 1] + .114 * pixels[i + 2];
      const light = Math.max(0, Math.min(255, (gray - 128) * factor + 128 + offset));
      const density = (invert.checked ? 255 - light : light) * pixels[i + 3] / 65025;
      line += chars[Math.round(density * (chars.length - 1))];
    }
    lines.push(line);
  }
  output.textContent = lines.join('\n');
  byId('size').textContent = cols + ' × ' + rows + ' Zeichen';
  zoom.disabled = byId('copyBtn').disabled = byId('downloadBtn').disabled = false;
  fitOutput();
}

async function loadPicture(source, label, index = -1, signal) {
  const id = ++request;
  const next = new Image();
  const url = typeof source === 'string' ? source : URL.createObjectURL(source);
  next.src = url;
  try {
    await next.decode();
    if (id !== request || signal?.aborted) return;
    if (!next.naturalWidth || !next.naturalHeight) throw new Error();
    const previous = image;
    image = next;
    try {
      render();
    } catch (error) {
      image = previous;
      render();
      throw error;
    }
    if (previous?.src.startsWith('blob:')) URL.revokeObjectURL(previous.src);
    byId('sourcePreview').src = url;
    byId('sourcePreview').hidden = false;
    byId('imageMeta').textContent = label + ' · ' + next.naturalWidth + ' × ' + next.naturalHeight + ' Pixel';
    samples.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    if (index >= 0) sample = index;
    Kurs.feedback(sourceMessage, '');
    persist();
  } finally {
    if (image !== next && url.startsWith('blob:')) URL.revokeObjectURL(url);
  }
}

function showSample(index) {
  const button = samples[index];
  loadPicture(button.querySelector('img').src, button.title, index)
    .catch(() => Kurs.feedback(sourceMessage, 'Das Beispiel lässt sich hier nicht öffnen. Wähle eine Bilddatei.', 'error'));
}
samples.forEach((button, index) => button.addEventListener('click', () => showSample(index)));

byId('fileBtn').addEventListener('click', () => upload.click());
upload.addEventListener('change', () => {
  const file = upload.files[0];
  if (!file) return;
  upload.value = '';
  loadPicture(file, file.name)
    .catch(() => Kurs.feedback(sourceMessage, 'Wähle eine lesbare Bilddatei, zum Beispiel ein JPG oder PNG.', 'error'));
});

linkDialog.addEventListener('close', () => {
  linkRequest?.abort();
  Kurs.feedback(byId('linkError'), '');
});
byId('urlForm').addEventListener('submit', async event => {
  event.preventDefault();
  const url = byId('imageUrl').value.trim();
  const message = byId('linkError');
  if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
    Kurs.feedback(message, 'Gib einen vollständigen Bildlink mit https:// ein.', 'error');
    return;
  }
  linkRequest = new AbortController();
  const { signal } = linkRequest;
  byId('loadUrlBtn').disabled = true;
  Kurs.feedback(message, 'Bild wird geladen …');
  try {
    const response = await fetch(url, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
    if (!response.ok) throw new Error();
    const file = await response.blob();
    if (signal.aborted) return;
    await loadPicture(file, 'Bildlink', -1, signal);
    if (!signal.aborted) linkDialog.close();
  } catch {
    if (!signal.aborted) Kurs.feedback(message, 'Dieser Link funktioniert hier nicht. Speichere das Bild und wähle die Datei aus.', 'error');
  } finally {
    if (linkRequest.signal === signal) byId('loadUrlBtn').disabled = false;
  }
});

controls.forEach(control => control.addEventListener('input', () => { render(); persist(); }));
byId('resetBtn').addEventListener('click', () => {
  [width, brightness, contrast].forEach(input => { input.value = input.defaultValue; });
  charset.selectedIndex = 0;
  invert.checked = false;
  render();
  persist();
});

zoom.addEventListener('click', () => {
  const enlarge = zoom.getAttribute('aria-pressed') !== 'true';
  zoom.setAttribute('aria-pressed', enlarge);
  zoom.textContent = enlarge ? 'Einpassen' : 'Vergrößern';
  fitOutput();
});

byId('copyBtn').addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(output.textContent);
    copied = true;
  } catch {
    const field = document.createElement('textarea');
    field.value = output.textContent;
    document.body.append(field);
    field.select();
    try { copied = document.execCommand('copy'); } catch { /* Browser blockiert Kopieren. */ }
    field.remove();
    byId('copyBtn').focus({ preventScroll: true });
  }
  Kurs.feedback(statusBox, copied ? 'Dein Zeichenbild wurde kopiert.' : 'Kopieren ist gesperrt. Speichere die Textdatei.', copied ? 'success' : 'error');
});
byId('downloadBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([output.textContent], { type: 'text/plain;charset=utf-8' }));
  link.download = 'ascii-kunst.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  Kurs.feedback(statusBox, 'Der Download wurde gestartet.', 'success');
});

const saved = Kurs.read(storageKey);
for (const [control, value] of [[width,saved.width], [brightness,saved.brightness], [contrast,saved.contrast]]) {
  if (Number.isFinite(value)) control.value = value;
}
if (Object.hasOwn(sets, saved.charset)) charset.value = saved.charset;
invert.checked = saved.invert === true;
new ResizeObserver(fitOutput).observe(output);
render();
showSample(Number.isInteger(saved.sample) && samples[saved.sample] ? saved.sample : 0);
