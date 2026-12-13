// Die Aufgaben und der Dateiaustausch verwenden dieselben Speicherschlüssel.
const courseStorage = Object.freeze({
  binaerzahlen: 'tc6-binary-visualizer-state-v1',
  'ascii-kunst': 'inf6-ascii-kunst-v1',
  grundstruktur: 'inf6-grundstrukturen-v1',
  'hard-und-software': 'tc6-hard-software-state-v1',
  'von-neumann': 'inf6-von-neumann-punkte-v2'
});

(() => {
  'use strict';
  const app = 'tc6-lernhilfe';
  const current = document.body.dataset.pageKey;
  const sectionsKey = 'inf6-hard-und-software-abschnitte-v1';
  const receipt = 'inf6-import-message';
  const importKey = 'inf6-last-import-v1';
  const toolbar = document.querySelector('.progress-toolbar');
  toolbar.insertAdjacentHTML('afterbegin', `
    <button class="progress-btn" id="saveProgressBtn" type="button">Fortschritt speichern ↑</button>
    <button class="progress-btn" id="loadProgressBtn" type="button">Fortschritt laden ↓</button>
    <input id="loadProgressFile" type="file" accept="application/json,.json" hidden>
  `);
  toolbar.insertAdjacentHTML('beforeend', '<span id="progressMessage" class="progress-message" role="status"></span>');
  const fileInput = document.getElementById('loadProgressFile');
  const message = document.getElementById('progressMessage');

  function report(text, error = false) {
    message.classList.toggle('error', error);
    message.textContent = text;
  }

  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const read = key => JSON.parse(localStorage.getItem(key));

  // Ältere Programme lassen sich auch vor dem ersten Besuch der neuen Rechnerseite sichern.
  function upgradePrograms(programs, guided = {}) {
    const lab = {};
    for (const [id, source] of Object.entries(programs || {})) {
      if (typeof source === 'string') lab[id] = { source };
    }
    return { ...guided, lab };
  }

  function collect() {
    const pages = {};
    for (const [page, key] of Object.entries(courseStorage)) {
      let pageState = read(key);
      if (!pageState && page === 'von-neumann') {
        const guided = read('inf6-von-neumann-punkte-v1');
        const programs = read('tc6-von-neumann-state-v1')?.taskPrograms;
        if (guided || programs) pageState = upgradePrograms(programs, guided);
      }
      if (!pageState) continue;
      pages[page] = { pageState };
      if (page === 'hard-und-software') pages[page].sections = read(sectionsKey) || {};
    }
    return { app, version: 3, savedAt: new Date().toISOString(), pages };
  }

  function download() {
    try {
      const data = collect();
      if (!Object.keys(data.pages).length) {
        report('Beginne zuerst eine Aufgabe. Danach kannst du deinen Fortschritt speichern.');
        return;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'tc6-fortschritt-' + data.savedAt.slice(0, 10) + '.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      report('Der Download für alle bearbeiteten Themen wurde gestartet.');
    } catch {
      report('Dein Fortschritt konnte nicht gelesen werden. Prüfe den Browserspeicher.', true);
    }
  }

  const valid = {
    binaerzahlen: s => Number.isInteger(s.currentValue) && Number.isInteger(s.currentMission),
    'ascii-kunst': s => Number.isInteger(s.sample) && Number.isFinite(s.width),
    grundstruktur: s => record(s.steps) && Object.values(s.steps).every(Number.isInteger),
    'hard-und-software': s => Number.isInteger(s.currentMission) && Array.isArray(s.completedMissions),
    'von-neumann': s => Array.isArray(s.progress) || record(s.lab)
  };

  function prepare(data) {
    if (data?.app !== app || ![2, 3].includes(data.version) || !record(data.pages)) {
      throw new Error('Das ist keine Fortschrittsdatei aus diesem Kurs.');
    }
    const changes = new Map();
    for (const [page, key] of Object.entries(courseStorage)) {
      const entry = data.pages[page];
      if (!Object.hasOwn(data.pages, page)) continue;
      if (!record(entry)) throw new Error('Die Datei enthält einen ungültigen Aufgabenstand.');
      if (data.version === 2 && !entry.pageState) continue;
      let state = entry.pageState;
      if (page === 'von-neumann' && data.version === 2 && record(state?.taskPrograms)) {
        state = upgradePrograms(state.taskPrograms);
      }
      if (!record(state) || !valid[page](state)) {
        throw new Error('Die Datei enthält einen ungültigen Aufgabenstand.');
      }
      changes.set(key, JSON.stringify(state));
      if (page === 'hard-und-software' && record(entry.sections)) {
        changes.set(sectionsKey, JSON.stringify(entry.sections));
      }
    }
    if (!changes.size) throw new Error('Diese Datei enthält keine gespeicherten Aufgabenstände.');
    return changes;
  }

  function restore(changes) {
    // Erst alles prüfen und bei zu wenig Speicher die bisherigen Stände zurückholen.
    const previous = new Map();
    // Auch schon geöffnete Aufgabenseiten müssen die neuen Stände übernehmen.
    changes.set(importKey, JSON.stringify({ time: Date.now(), keys: [...changes.keys()] }));
    try {
      for (const [key, value] of changes) {
        const old = localStorage.getItem(key);
        localStorage.setItem(key, value);
        previous.set(key, old);
      }
    } catch {
      for (const [key, old] of [...previous].reverse()) {
        if (old === null) localStorage.removeItem(key);
        else localStorage.setItem(key, old);
      }
      throw new Error('Der Browser konnte die Aufgabenstände nicht speichern.');
    }
    const success = 'Fortschritt geladen. Du kannst weiterarbeiten.';
    report(success);
    if (changes.has(courseStorage[current])) {
      try { sessionStorage.setItem(receipt, success); } catch { /* Die Daten sind bereits gespeichert. */ }
      location.reload();
    }
  }

  document.getElementById('saveProgressBtn').addEventListener('click', download);
  document.getElementById('loadProgressBtn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    fileInput.value = '';
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      report('Wähle eine lesbare JSON-Datei mit deinem Fortschritt.', true);
      return;
    }
    try {
      restore(prepare(data));
    } catch (error) {
      report(error.message, true);
    }
  });

  // Gilt auch beim Zurückgehen zu einer zwischengespeicherten Aufgabe.
  if (courseStorage[current]) {
    try {
      const initialImport = localStorage.getItem(importKey);
      const sync = () => {
        const latest = localStorage.getItem(importKey);
        if (latest && latest !== initialImport && JSON.parse(latest).keys.includes(courseStorage[current])) {
          location.reload();
        }
      };
      window.addEventListener('storage', event => { if (event.key === importKey) sync(); });
      window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
    } catch { /* Bei gesperrtem Speicher bleiben die Übungen benutzbar. */ }
  }

  try {
    const success = sessionStorage.getItem(receipt);
    if (success) {
      sessionStorage.removeItem(receipt);
      report(success);
    }
  } catch { /* Ohne Sitzungsspeicher entfällt nur der Hinweis nach dem Neuladen. */ }
})();
