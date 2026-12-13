'use strict';

const practice = [
  {
    id: 'double', title: 'Verdoppler',
    text: 'Lies eine Zahl ein, verdopple sie und gib sie aus.',
    tip: 'Beginne mit „in a“. Lade die Zahl mit „ld a“ in den Akku. Welcher Befehl verdoppelt sie?',
    tests: [[[7],[14]], [[3],[6]], [[0],[0]], [[-2],[-4]]]
  },
  {
    id: 'average', title: 'Durchschnitt von zwei Zahlen',
    text: 'Lies zwei Zahlen ein und gib ihren Durchschnitt aus.',
    tip: 'Addiere beide Zahlen und teile die Summe durch 2. Die Eingaben bleiben in ihren Fächern.',
    tests: [[[8,12],[10]], [[1,2],[1.5]], [[3,6],[4.5]], [[0,0],[0]]]
  },
  {
    id: 'sum3', title: 'Summe aus drei Zahlen',
    text: 'Lies drei Zahlen ein und gib ihre Summe aus.',
    tip: 'Nutze drei verschiedene Fächer. Lade nur die erste Zahl und addiere die beiden anderen.',
    tests: [[[3,4,5],[12]], [[1,0,2],[3]], [[5,1,7],[13]], [[0,0,0],[0]]]
  },
  {
    id: 'diff2', title: 'Differenz mal 2',
    text: 'Ziehe b von a ab, verdopple das Ergebnis und gib es aus.',
    tip: 'Lies zuerst a und dann b ein. Bei „sub b“ zieht die ALU den Wert von b von der Zahl im Akku ab.',
    tests: [[[12,5],[14]], [[7,7],[0]], [[1,4],[-6]], [[6,2],[8]]]
  },
  {
    id: 'stored', title: 'Zwischenergebnis nutzen',
    text: 'Speichere a + b in e, lade e erneut und addiere c. Gib das Ergebnis aus.',
    tip: 'Lies a, b und c ein. Mit „st e“ sicherst du die erste Summe. Mit „ld e“ holst du sie zurück.',
    tests: [[[2,8,10],[20]], [[3,4,5],[12]], [[1,2,0],[3]], [[6,0,3],[9]]]
  },
  {
    id: 'fibonacci', title: 'Erste 5 Fibonacci-Zahlen',
    text: 'Gib 0, 1, 1, 2 und 3 nacheinander aus.',
    tip: 'Beginne mit 0 und 1. Jede weitere Zahl ist die Summe der beiden vorigen. Speichere sie und gib die Werte einzeln aus.',
    tests: [[[],[0,1,1,2,3]]]
  }
];
const levels = ['Leicht','Mittel','Schwer'];
const sequence = values => values.map(Machine.fmt).join(' · ');
function sample(t) {
  const [values, expected] = t.tests[0];
  const input = values.length ? 'Teste mit ' + (values.length === 1 ? 'Eingabe ' : 'Eingaben ') +
    new Intl.ListFormat('de').format(values.map(Machine.fmt)) + '.' : 'Keine Eingabe nötig.';
  return input + ' ' + (expected.length === 1 ? 'Erwartete Ausgabe ' : 'Erwartete Ausgaben ') + sequence(expected) + '.';
}

function newLab(saved = {}, legacy = {}) {
  const work = {};
  for (const {id} of practice) {
    const old = saved?.[id] || {};
    const source = old.source ?? legacy?.[id];
    work[id] = {
      source: typeof source === 'string' ? source : '',
      phases: Number.isSafeInteger(old.phases) && old.phases >= 0 ? old.phases : 0,
      inputs: Array.isArray(old.inputs) ? old.inputs.filter(Number.isFinite) : [],
      checked: old.checked === true, tip: old.tip === true,
      draft: typeof old.draft === 'string' ? old.draft : ''
    };
  }
  return work;
}
function exam(t, source) {
  const code = Machine.parse(source);
  return t.tests.map(([inputs, expected]) => {
    const m = Machine.run(code,{inputs});
    let problem = '';
    if (m.error) problem = m.trace;
    else if (m.waiting || m.used !== inputs.length) problem = 'Prüfe die Anzahl der Eingaben.';
    else if (t.id === 'stored' && !m.reloadedSum) problem = 'Speichere die Summe in e und lade sie mit „ld e“ wieder.';
    else if (m.output.length !== expected.length || expected.some((n,i) => Math.abs(n - m.output[i]) > 1e-9)) {
      problem = 'Ziel ' + sequence(expected);
    }
    const label = inputs.length ? sequence(inputs) : 'Ohne Eingabe';
    return {ok: !problem, text: label + ' → ' + (sequence(m.output) || '–') + (problem ? ' · ' + problem : ' ✓')};
  });
}
function passed(t) {
  const work = state.lab[t.id];
  return work.checked && exam(t,work.source).every(r => r.ok);
}
function listTasks() {
  $('choices').replaceChildren();
  levels.forEach((level, group) => {
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = level;
    section.append(heading);
    practice.slice(group * 2, group * 2 + 2).forEach(t => {
      const btn = document.createElement('button');
      const done = passed(t);
      btn.className = 'exercise' + (done ? ' done' : '');
      btn.innerHTML = '<strong>' + t.title + '</strong><span>' + t.text + '</span><small>' +
        sample(t) + '</small><b>' + (done ? '✓ Geschafft · erneut öffnen' : 'Bearbeiten') + '</b>';
      btn.onclick = () => {
        state.choice = t.id;
        go(5);
      };
      section.append(btn);
    });
    $('choices').append(section);
  });
}

const labTask = () => practice.find(t => t.id === state.choice);
const labWork = () => state.lab[state.choice];
const labHelp = [
  ['in a','Lies eine Zahl ein und speichere sie in a.'],
  ['ld a','Kopiere den Wert aus a in den Akku. Auch „ld 5“ ist möglich.'],
  ['st e','Speichere den Akkuwert in e. Der Akku behält seinen Wert.'],
  ['add b / sub b','Addiere b zum Akku oder ziehe b davon ab.'],
  ['mul 2 / div 2','Multipliziere oder teile den Akkuwert durch 2. Bei allen vier Rechenbefehlen kannst du ein Fach oder eine Zahl einsetzen.'],
  ['out akku','Gib den Akkuwert aus. Auch „out e“ und „out 1“ sind möglich.'],
  ['end','Beende die Ausführung. Ein Befehl pro Zeile.']
];
let timer = null;
function pauseLab() {
  clearInterval(timer);
  timer = null;
  if ($('auto')) $('auto').textContent = 'Auto';
}
function labEditor() {
  const t = labTask();
  return '<p class="example">' + sample(t) + '</p>' +
    '<label for="source">Dein Programm</label>' +
    '<textarea id="source" rows="8" spellcheck="false" autocapitalize="off" placeholder="Ein Befehl pro Zeile"></textarea>' +
    '<form id="insert" class="action-row">' +
      '<select aria-label="Befehl" id="opcode" required><option value="">Befehl …</option>' +
      Object.keys(Machine.ops).map(op => '<option>' + op + '</option>').join('') + '</select>' +
      '<input id="operand" aria-label="Fach oder Zahl" placeholder="Fach / Zahl" autocomplete="off" hidden>' +
      '<button class="btn ghost">Einfügen</button></form>' +
    '<p class="guide" id="guide">Tippe Befehle ein oder wähle sie aus. „Hilfe“ erklärt die Befehle.</p>' +
    '<div class="action-row"><button class="btn" id="tick">Befehl holen</button>' +
      '<button class="btn ghost" id="auto">Auto</button><button class="btn ghost" id="rewind">Zum Anfang</button></div>' +
    '<form id="live" class="action-row" hidden><label><span id="request"></span>' +
      '<input id="value" type="text" inputmode="decimal" autocomplete="off"></label><button class="btn">Übernehmen</button></form>' +
    '<div class="action-row"><button class="btn ghost" id="grade">Programm prüfen</button></div>' +
    '<div id="test-results"></div><details id="tip"><summary>Ich brauche einen Tipp</summary><p>' + t.tip + '</p></details>';
}

function labMachine() {
  const w = labWork();
  const code = Machine.parse(w.source);
  return {code, m: Machine.run(code, w)};
}

function updateLab() {
  const w = labWork();
  const {code, m} = labMachine();
  const finished = m.halted || (code.length > 0 && m.pos === code.length);
  const blocked = finished || m.waiting || m.error;
  if (finished || m.error) pauseLab();
  $('tick').disabled = !!blocked;
  $('auto').disabled = !!blocked && timer === null;
  $('tick').textContent = m.fetched ? 'Ausführen' : 'Befehl holen';
  $('live').hidden = !m.waiting;
  $('request').textContent = 'Eingabe für ' + m.waiting;
  if (!m.phases && !m.error) m.trace = code.length ? 'Bereit für den ersten Befehl.' : 'Das Speicherwerk wartet auf dein Programm.';
  setBoard(m,code);
  $('test-results').replaceChildren();
  if (w.checked) {
    const results = exam(labTask(),w.source);
    for (const r of results) {
      const line = document.createElement('span');
      line.className = r.ok ? 'success' : 'error';
      line.textContent = r.text;
      $('test-results').append(line);
    }
    const correct = results.filter(r => r.ok).length;
    feedback(correct === results.length ? 'Geschafft! Alle Tests stimmen.' :
      correct + ' von ' + results.length + ' Tests stimmen. Prüfe die markierten Ergebnisse.', correct === results.length ? 'success' : 'error');
  } else if (m.error) feedback(m.trace,'error');
  else if (finished) feedback('Programm beendet. Prüfe jetzt deine Lösung mit „Programm prüfen“.');
  else feedback();
  markProgress();
  save();
}

function tickLab() {
  const w = labWork();
  const {code,m} = labMachine();
  if (!code.length) {
    pauseLab();
    feedback('Schreibe zuerst einen Befehl.', 'error');
    return;
  }
  if (m.waiting) return;
  if (m.error || m.halted || m.pos === code.length) return pauseLab();
  w.phases++;
  updateLab();
  if (!$('live').hidden) $('value').focus();
}

function bindLab() {
  const w = labWork();
  const source = $('source');
  source.value = w.source;
  $('tip').open = w.tip;
  $('tip').ontoggle = event => {
    if (event.target !== $('tip')) return;
    w.tip = event.target.open;
    save();
  };
  function rewind() {
    pauseLab();
    w.phases = 0;
    w.inputs = [];
    w.draft = $('value').value = '';
    updateLab();
  }
  source.oninput = () => {
    w.source = source.value;
    w.checked = false;
    rewind();
  };
  $('opcode').onchange = () => {
    const op = $('opcode').value;
    $('operand').hidden = !op || op === 'end';
    $('operand').required = !$('operand').hidden;
    $('operand').value = '';
    $('guide').textContent = Machine.ops[op] || 'Wähle einen Befehl.';
  };
  $('insert').onsubmit = event => {
    event.preventDefault();
    const op = $('opcode').value;
    const arg = op === 'end' ? '' : $('operand').value.trim();
    const cmd = op + (arg ? ' ' + arg : '');
    const parsed = Machine.parse(cmd)[0];
    if (!parsed || parsed.error || arg.includes('#')) return feedback(parsed?.error || 'Wähle einen Befehl.', 'error');
    const before = source.value.slice(0,source.selectionStart);
    const after = source.value.slice(source.selectionEnd);
    source.setRangeText((before && !before.endsWith('\n') ? '\n' : '') + cmd +
      (after.startsWith('\n') ? '' : '\n'), source.selectionStart, source.selectionEnd, 'end');
    source.oninput();
    $('operand').value = '';
    source.focus();
  };
  $('value').value = w.draft;
  $('value').oninput = () => { w.draft = $('value').value; save(); };
  $('live').onsubmit = event => {
    event.preventDefault();
    const n = Machine.number($('value').value.trim());
    if (n === null) return feedback('Gib eine Zahl ein, zum Beispiel 3 oder 1,5.', 'error');
    w.inputs.push(n);
    w.draft = $('value').value = '';
    updateLab();
    if (timer !== null) {
      pauseLab();
      if (!$('tick').disabled) startAuto();
    }
    $('tick').focus({preventScroll:true});
  };
  $('grade').onclick = () => {
    pauseLab();
    if (!Machine.parse(w.source).length) return feedback('Schreibe zuerst ein Programm.', 'error');
    w.checked = true;
    updateLab();
  };
  $('rewind').onclick = rewind;
  $('tick').onclick = () => { pauseLab(); tickLab(); };
  function startAuto() {
    $('auto').textContent = 'Pause';
    timer = setInterval(tickLab, 850);
  }
  $('auto').onclick = () => {
    if (timer !== null) {
      pauseLab();
      updateLab();
      return;
    }
    startAuto();
    tickLab();
  };
  updateLab();
}
window.addEventListener('pagehide', pauseLab);
document.querySelector('[data-dialog="help"]').addEventListener('click', () => {
  if (timer !== null) {
    pauseLab();
    updateLab();
  }
});
