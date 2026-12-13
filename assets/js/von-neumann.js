'use strict';

// Alle fünf Versuche benutzen dieselbe Maschine. Ein leerer Platz ist keine Null.
const commands = {
  a:   { name: 'Lade A', meaning: 'Kopiere A ins Rechenwerk.' },
  b:   { name: 'Lade B', meaning: 'Kopiere B ins Rechenwerk.' },
  x2:  { name: 'Mal 2', meaning: 'Verdopple die Arbeitszahl.' },
  x3:  { name: 'Mal 3', meaning: 'Verdreifache die Arbeitszahl.' },
  put: { name: 'Speichere C', meaning: 'Kopiere die Arbeitszahl in Fach C.' },
  add: { name: 'Addiere C', meaning: 'Zähle den Wert von C zur Arbeitszahl dazu.' },
  out: { name: 'Ausgeben', meaning: 'Zeige die Arbeitszahl auf der Anzeigetafel.' }
};
const keys = Object.keys(commands);
const goals = [3, 4, 7, 6];
const tests = [[3, 1], [0, 4], [5, 0], [2, 3]];
const total = (a, b) => 2 * a + 3 * b;
const score = n => n === 1 ? '1 Punkt' : n + ' Punkte';
const shown = n => n ?? '–';
const $ = id => document.getElementById(id);
const storageKey = 'inf6-von-neumann-punkte-v1';

function run(program, a, b, steps = program.length) {
  const m = { a, b, c: null, acc: null, out: null, writes: 0, pos: 0,
    active: [], trace: '', error: '' };
  for (const op of program.slice(0, steps)) {
    const n = m.acc;
    if (op !== 'a' && op !== 'b' && n === null) {
      m.error = 'Das Rechenwerk ist leer. Lade zuerst eine Zahl.';
    } else if (op === 'add' && m.c === null) {
      m.error = 'Fach C ist noch leer. Sichere dort zuerst ein Ergebnis.';
    }
    if (m.error) {
      m.active = [op === 'add' && m.c === null ? 'memory' : 'alu'];
      m.trace = 'Stopp in Zeile ' + (m.pos + 1) + ' · ' + m.error;
      break;
    }
    m.pos++;
    switch (op) {
      case 'a':
      case 'b':
        m.acc = m[op];
        m.active = ['memory', 'alu'];
        m.trace = 'Fach ' + op.toUpperCase() + ' → Rechenwerk · Die ' + m.acc + ' wird kopiert.';
        break;
      case 'x2':
      case 'x3': {
        const factor = op === 'x2' ? 2 : 3;
        m.acc *= factor;
        m.active = ['alu'];
        m.trace = 'Rechenwerk · ' + n + ' × ' + factor + ' = ' + m.acc;
        break;
      }
      case 'put':
        m.c = n;
        m.active = ['alu', 'memory'];
        m.trace = 'Rechenwerk → Fach C · Die ' + n + ' bleibt in C erhalten.';
        break;
      case 'add':
        m.acc += m.c;
        m.active = ['memory', 'alu'];
        m.trace = 'Fach C → Rechenwerk · ' + n + ' + ' + m.c + ' = ' + m.acc;
        break;
      case 'out':
        m.out = n;
        m.writes++;
        m.active = ['alu', 'display'];
        m.trace = 'Rechenwerk → Ausgabewerk · Die Anzeige zeigt ' + n + '.';
        break;
    }
  }
  return m;
}

const lessons = [
  ['Wo bleibt die Zahl?', 'Beim Basketball hat dein Team dreimal getroffen. Gib die Anzahl der Treffer ein.'],
  ['Wer macht daraus Punkte?', 'Jeder Treffer zählt zwei Punkte. Die 3 liegt schon in Fach A. Führe die Befehle selbst aus.'],
  ['Wer holt den nächsten Befehl?', 'Diesmal sind es vier Treffer. Im Speicher liegt jetzt auch ein Programm. Das Steuerwerk holt immer einen Befehl und lässt ihn ausführen.'],
  ['Wie rettest du die 6?', 'Drei Treffer zählen je zwei Punkte. Dazu kommen fünf Bonuspunkte in B. Das Rechenwerk hat nur Platz für eine Arbeitszahl.'],
  ['Wie viele Punkte hat dein Team?', 'Das Spiel ist vorbei. Die Zweier und Dreier wurden schon getrennt gezählt. Berechne die Punkte für beide Gruppen und gib die Summe einmal aus.']
];
const glossary = [
  [0, 'Eingabewerk', 'Nimmt Daten an, zum Beispiel die Zahl, die du eintippst.'],
  [0, 'Speicherwerk', 'Bewahrt Zahlen in Fächern auf. Ein Buchstabe gibt an, welches Fach du meinst.'],
  [0, 'Ausgabewerk', 'Gibt ein Ergebnis nach außen weiter, zum Beispiel an eine Anzeigetafel.'],
  [1, 'Rechenwerk', 'Rechnet mit der Arbeitszahl. Wenn du eine neue Zahl lädst, ersetzt sie die alte.'],
  [2, 'Steuerwerk', 'Holt den nächsten Befehl aus dem Speicher, entschlüsselt ihn und steuert die Ausführung.'],
  [2, 'Bus', 'Verbindet die Werke. Über diese Leitungen gelangen Befehle und Daten von einem Werk zum anderen.'],
  [2, 'Von-Neumann-Rechner', 'Programm und Daten liegen im selben Speicherwerk. Mit einem anderen Programm kann derselbe Rechner eine andere Aufgabe lösen.']
];
function fresh() {
  return { stage: 0, progress: [0, 0, 0, 0], entry: '', triple: false, program: [],
    a: '', b: '', steps: 0, checked: false, tip: false };
}
function restore() {
  const saved = Kurs.read(storageKey);
  const s = fresh();
  const bounded = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
  s.stage = bounded(saved.stage, 4);
  s.progress = goals.map((max, i) => bounded(saved.progress?.[i], max));
  for (const field of ['a','b','entry']) {
    if (typeof saved[field] === 'string' && /^\d{0,2}$/.test(saved[field])) s[field] = saved[field];
  }
  if (Array.isArray(saved.program)) s.program = saved.program.filter(op => keys.includes(op)).slice(0, 12);
  s.steps = bounded(saved.steps, s.program.length);
  s.triple = saved.triple === true;
  s.tip = saved.tip === true;
  s.checked = saved.checked === true;
  return s;
}
let state = restore();
const save = () => Kurs.save(storageKey, state);
const feedback = (text = '', type = '') => Kurs.feedback($('feedback'), text, type);
const button = (action, label, ghost = false) =>
  '<button class="btn' + (ghost ? ' ghost' : '') + '" data-action="' + action + '">' + label + '</button>';
const row = content => '<div class="action-row">' + content + '</div>';
const prompt = text => '<p class="prompt">' + text + '</p>';
const numberField = (id, label) => '<label>' + label + '<input type="number" id="' + id +
  '" inputmode="numeric" min="0" max="9" step="1" placeholder="0–9"></label>';

function setBoard(m, program = [], fetched = false) {
  const stage = state.stage;
  const editing = stage === 4;
  const controlled = stage >= 2;
  const current = fetched || m.error ? m.pos : m.pos - 1;
  $('program-area').hidden = !controlled;
  $('control').hidden = !controlled;
  $('alu').hidden = stage === 0;
  document.querySelector('.processor').hidden = stage === 0;
  $('bus').classList.toggle('named', controlled);
  $('bus').classList.toggle('transfer', m.active.length > 1);
  document.querySelectorAll('.unit').forEach(el => el.classList.toggle('active', m.active.includes(el.id)));
  $('cells').innerHTML = (stage < 3 ? ['a'] : ['a','b','c']).map(id =>
    '<div><b>' + id.toUpperCase() + '</b><strong>' + shown(m[id]) + '</strong></div>').join('');
  $('acc').textContent = shown(m.acc);
  $('out').textContent = shown(m.out);
  $('incoming').textContent = stage === 0 ? (state.progress[0] ? 'Eingelesen' : 'Bereit')
    : stage < 3 ? 'A = ' + m.a : m.a === null ? 'Bereit' : 'A = ' + m.a + ' · B = ' + m.b;
  const values = ['A = ' + shown(m.a)];
  if (stage >= 3) values.push('B = ' + shown(m.b), 'C = ' + shown(m.c));
  if (stage > 0) values.push('Rechenwerk ' + shown(m.acc));
  values.push('Anzeige ' + shown(m.out));
  $('summary').textContent = values.join(' · ');
  $('trace').textContent = m.trace;
  requestAnimationFrame(connectUnits);
  if (!controlled) return;
  $('line').textContent = current < 0 ? 'Bereit' : 'Zeile ' + (current + 1) + (fetched ? ' geholt' : m.error ? ' gestoppt' : ' ausgeführt');
  $('command').textContent = current < 0 ? '–' : commands[program[current]].name;
  $('program').replaceChildren();
  program.forEach((op, i) => {
    const li = document.createElement('li');
    if (current === i) li.className = m.error ? 'fault' : 'current';
    const name = document.createElement('span');
    name.textContent = commands[op].name;
    li.append(name);
    if (editing) {
      for (const [action, label, title] of [['up','↑','nach oben'], ['down','↓','nach unten'], ['remove','×','löschen']]) {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.dataset.edit = action;
        btn.dataset.index = i;
        btn.disabled = (action === 'up' && !i) || (action === 'down' && i === program.length - 1);
        btn.setAttribute('aria-label', 'Zeile ' + (i + 1) + ' ' + title);
        li.append(btn);
      }
    }
    $('program').append(li);
  });
}

// Die Anschlüsse folgen der tatsächlichen Lage der Werke, auch im schmalen Layout.
function connectUnits() {
  const box = document.querySelector('.board').getBoundingClientRect();
  const pin = (id, edge) => {
    const rect = $(id).getBoundingClientRect();
    const x = edge === 'right' ? rect.right : rect.left + rect.width / 2;
    const y = edge === 'right' ? rect.top + rect.height / 2 : rect[edge];
    return [x - box.left, y - box.top];
  };
  const bus = $('bus').getBoundingClientRect();
  const y = bus.top + bus.height / 2 - box.top;
  const ends = [pin('entry','top'), pin('display','top')];
  if (state.stage < 2) {
    ends.push(pin('memory','bottom'));
    if (state.stage === 1) ends.push(pin('alu','bottom'));
  } else {
    const stacked = $('memory').getBoundingClientRect().bottom <= $('alu').getBoundingClientRect().top;
    ends.push(pin('memory',stacked ? 'right' : 'bottom'), pin('control','right'), pin('alu','right'));
  }
  const right = box.width - 8;
  const branches = ends.map(([x,top], i) => {
    const side = i >= 2 && state.stage >= 2 && (i > 2 || x > box.width * .8);
    return 'M' + x + ' ' + top + (side ? 'H' + right : '') + 'V' + y;
  });
  const start = Math.min(...ends.map(p=>p[0]));
  const end = state.stage < 2 ? Math.max(...ends.map(p=>p[0])) : right;
  $('wires').setAttribute('d', branches.join(' ') + 'M' + start + ' ' + y + 'H' + end);
}

function first(n) {
  const m = run([], n ? 3 : null, null);
  m.active = n === 0 ? ['entry'] : n < 3 ? ['entry','memory'] : ['memory','display'];
  m.trace = n === 0 ? 'Das Eingabewerk wartet auf deine Zahl.'
    : n < 3 ? 'Eingabewerk → Speicherwerk · Die 3 liegt in Fach A.'
    : 'Speicherwerk → Ausgabewerk · Jetzt erscheint die 3.';
  if (n === 3) m.out = 3;
  setBoard(m);
  $('sheet').textContent = 'Verfolge den Weg der Zahl. Was ist vor dem Anzeigen noch leer?';
  if (n === 0) return '<form id="read" class="action-row" novalidate>' + numberField('entry-number','Treffer') +
    '<button class="btn">Einlesen</button></form>';
  if (n === 1) return prompt('Die Eingabe ist weg. Was sieht das Publikum jetzt auf der Anzeigetafel?') +
    row(button('wrong', 'Die 3', true) + button('forward','Noch nichts',true));
  if (n === 2) return prompt('Die Zahl ist gespeichert. Schicke sie jetzt an die Anzeigetafel.') + row(button('forward','A anzeigen'));
  feedback('Einlesen, Speichern und Ausgeben sind drei verschiedene Aufgaben.', 'success');
  return '';
}

function second(n) {
  const m = run(['a','x2','out'], 3, null, [0,1,2,2,3][n]);
  if (!n) m.trace = 'Speicherwerk · Die 3 wartet in Fach A.';
  setBoard(m);
  $('sheet').textContent = 'Beobachte nach jedem Befehl, was sich ändert. Ein Strich steht für ein leeres Feld.';
  if (n === 0) return prompt('Kopiere die Trefferzahl ins Rechenwerk.') + row(button('forward','Lade A'));
  if (n === 1) return prompt('Die 3 ist jetzt die Arbeitszahl. Was ergibt das Doppelte?') + row(button('forward','Mal 2'));
  if (n === 2) return prompt('Warum steht in Fach A immer noch die 3?') +
    row(button('forward','Das Rechenwerk rechnet mit einer Kopie.',true) + button('wrong','Das Speicherwerk hat falsch gerechnet.',true));
  if (n === 3) return prompt('Die 6 ist berechnet. Zeige dem Publikum das Ergebnis.') + row(button('forward','Ausgeben'));
  feedback('Drei Treffer ergeben sechs Punkte. Die ursprüngliche Trefferzahl bleibt in A.', 'success');
  return '';
}

function third(n) {
  const program = ['a', state.triple ? 'x3' : 'x2', 'out'];
  const fetched = n < 6 && n % 2 === 1;
  const m = run(program, 4, null, Math.floor(n / 2));
  if (!n) m.trace = 'Im Speicher stehen die Zahl 4 und drei Befehle.';
  if (fetched) {
    m.active = ['memory','control'];
    m.trace = 'Speicherwerk → Steuerwerk · ' + commands[program[m.pos]].name + ' kommt über den Bus.';
  }
  setBoard(m, program, fetched);
  $('sheet').textContent = 'Beobachte beim Holen den Bus. Zeige im Speicher auf einen Befehl und einen Datenwert.';
  if (n < 6) {
    const op = commands[program[m.pos]];
    return prompt(fetched ? '' + op.meaning : 'Welcher Befehl kommt als Nächstes? Lies Zeile ' + (m.pos + 1) + '.') +
      row(button('forward', fetched ? 'Befehl ausführen' : 'Befehl holen'));
  }
  if (n === 6) return prompt('Wo lagen die Zahl 4 und der Befehl „' + commands[program[1]].name + '“ vor dem Start?') +
    row(button('wrong','Beide im Steuerwerk',true) + button('forward','Beide im Speicherwerk',true));
  feedback('Beim Von-Neumann-Rechner liegen Daten und Programm im selben Speicherwerk. Das Steuerwerk holt die Befehle der Reihe nach.', 'success');
  return row(button('swap',state.triple ? 'Mit „Mal 2“ wiederholen' : 'Nur Zeile 2 ändern und „Mal 3“ testen',true));
}

function fourth(n) {
  const program = n < 2 ? ['a','x2','b'] : ['a','x2','put','b','add','out'];
  const m = run(program, 3, 5, [2,3,2,3,4,5,6][n]);
  setBoard(m, program);
  $('sheet').textContent = 'Wann geht die 6 verloren? In welchem Fach kannst du sie sichern?';
  if (n === 0) return prompt('Die ersten zwei Befehle sind fertig. Was passiert mit der 6, wenn du B lädst? Vermute zuerst.') + row(button('forward','Lade B'));
  if (n === 1) return prompt('Die 5 hat die 6 ersetzt. Gehe einen Schritt zurück und ergänze einen Befehl.') + row(button('forward','Zurück zur 6'));
  if (n === 2) return prompt('Wie bleibt die 6 im Rechner verfügbar, auch wenn du gleich B lädst?') +
    row(button('wrong','Ausgeben',true) + button('forward','Speichere C',true));
  if (n === 3) return prompt('Die 6 ist gesichert. Lade die fünf Bonuspunkte.') + row(button('forward','Lade B'));
  if (n === 4) return prompt('Rechne die gesicherten Punkte dazu.') +
    row(button('forward','Addiere C',true) + button('wrong','Speichere C',true));
  if (n === 5) return prompt('Zeige die Summe auf der Anzeigetafel.') + row(button('forward','Ausgeben'));
  feedback('6 + 5 = 11. Fach C hat das erste Ergebnis aufbewahrt, während das Rechenwerk die 5 geladen hat.', 'success');
  return '';
}

function editor() {
  return '<div class="inputs">' +
    numberField('a','A · Anzahl der Zweier') + numberField('b','B · Anzahl der Dreier') + '</div>' +
    '<p class="example">4 Zweier und 2 Dreier ergeben <strong>4 × 2 + 2 × 3 = 14 Punkte</strong>. Die Reihenfolge der Treffer spielt keine Rolle.</p>' +
    prompt('Baue dein Programm mit den Befehlen. Verschiebe sie bei Bedarf mit ↑ und ↓.') +
    '<div class="palette">' + keys.map(op => button('insert-' + op, commands[op].name, true)).join('') + '</div>' +
    '<p id="preview" aria-live="polite"></p>' +
    row(button('step','Einzelschritt',true) + button('start','Ausführen') + button('check','4 Tests starten',true)) +
    '<div id="test-results"></div>' +
    '<details id="tip"><summary>Ich brauche einen Tipp</summary><p>Jeder Zweier zählt 2 Punkte, jeder Dreier 3. Berechne die Punkte für eine Gruppe und sichere sie in C. Wie kannst du die Punkte der anderen Gruppe dazuzählen?</p></details>';
}

function evaluateProgram() {
  const results = tests.map(([a,b]) => {
    const m = run(state.program,a,b);
    const ok = !m.error && m.writes === 1 && m.out === total(a,b);
    const result = m.error ? 'Stopp in Zeile ' + (m.pos + 1) : m.writes > 1 ? 'mehrere Ausgaben' : shown(m.out);
    return { ok, text: 'A = ' + a + ', B = ' + b + ' → ' + result + (ok ? ' ✓' : ' · Ziel ' + total(a,b)) };
  });
  return results;
}

function numbers() {
  const values = [state.a, state.b];
  return values.every(v => /^\d$/.test(v)) ? values.map(Number) : null;
}

function drawEditor() {
  const data = numbers();
  const m = run(state.program, ...(data || [null,null]), data ? state.steps : 0);
  if (!m.pos && !m.error) m.trace = data ? 'Daten eingelesen. Dein Programm beginnt in Zeile 1.' : 'Teste zuerst mit A = 4 und B = 2. Probiere dann andere Trefferzahlen.';
  setBoard(m, state.program);
  $('preview').textContent = state.program.length ? state.program.map(op => commands[op].name).join(' → ') : '';
  const results = state.checked ? evaluateProgram() : [];
  $('test-results').replaceChildren();
  for (const result of results) {
    const line = document.createElement('span');
    line.className = result.ok ? 'success' : 'error';
    line.textContent = result.text;
    $('test-results').append(line);
  }
  const solved = results.length === tests.length && results.every(r => r.ok);
  if (state.checked) {
    const count = results.filter(r => r.ok).length;
    feedback(solved ? 'Alle vier Tests stimmen. Erkläre deinem Partner, wann dein Programm Fach C braucht.'
      : count + ' von 4 Tests stimmen. Prüfe die erste Abweichung im Einzelschritt.', solved ? 'success' : 'error');
  } else if (m.error) {
    feedback(m.trace,'error');
  } else if (state.steps && state.steps === state.program.length) {
    const target = total(...data);
    if (!m.writes) feedback('Die Anzeigetafel ist leer. Welcher Befehl fehlt?', 'error');
    else if (m.writes !== 1) feedback('Gib nur das Gesamtergebnis aus.', 'error');
    else if (m.out !== target) feedback('Auf der Anzeige stehen ' + m.out + '. Erwartet waren ' + score(target) + '.', 'error');
    else feedback('Das Ergebnis stimmt für diese Eingabe. Teste nun mit weiteren Zahlen.', 'success');
  } else feedback();
  markProgress(solved);
}

function markProgress(solved) {
  document.querySelectorAll('.steps [data-stage]').forEach((tab, i) => {
    const done = i === 4 ? solved : state.progress[i] === goals[i];
    tab.classList.toggle('done',done);
    if (i === state.stage) tab.setAttribute('aria-current','step');
    else tab.removeAttribute('aria-current');
    tab.querySelector('b').textContent = done ? '✓' : i + 1;
  });
  $('next').hidden = state.stage === 4 || !document.querySelector('[aria-current="step"]').classList.contains('done');
}

function draw() {
  const i = state.stage;
  const n = state.progress[i];
  $('workspace').dataset.stage = i;
  $('chapter').textContent = 'Schritt ' + (i + 1) + ' von 5';
  $('question').textContent = lessons[i][0];
  $('context').textContent = lessons[i][1];
  $('record').hidden = i === 4;
  $('sheet-number').textContent = 'Aufgabe ' + (i + 1);
  $('hits').hidden = i !== 0 || n > 0;
  $('again').hidden = i !== 4 && !n;
  $('again').textContent = i === 4 ? 'Zum Programmanfang' : 'Noch einmal';
  $('glossary').innerHTML = glossary.filter(([from]) => from <= i).map(([,name,meaning]) =>
    '<dt>' + name + '</dt><dd>' + meaning + '</dd>').join('');
  if (i === 4) $('glossary').innerHTML += keys.map(key =>
    '<dt>' + commands[key].name + '</dt><dd>' + commands[key].meaning + '</dd>').join('');
  feedback();
  $('activity').innerHTML = [first,second,third,fourth,editor][i](n);
  if ($('entry-number')) $('entry-number').value = state.entry;
  if (i === 4) {
    $('a').value = state.a;
    $('b').value = state.b;
    $('tip').open = state.tip;
    $('tip').ontoggle = event => {
      if (event.target !== $('tip')) return;
      state.tip = event.target.open;
      save();
    };
    drawEditor();
  } else markProgress(state.checked && evaluateProgram().every(r => r.ok));
  save();
}

function go(i) {
  state.stage = i;
  draw();
  $('question').focus({ preventScroll: true });
  document.querySelector('.steps').scrollIntoView({block:'start'});
}
function advance() {
  state.progress[state.stage]++;
  draw();
  ($('activity').querySelector('button') || $('next')).focus({preventScroll:true});
}
function invalidate() {
  state.steps = 0;
  state.checked = false;
  drawEditor();
  save();
}
function edit(action, i) {
  const code = state.program;
  const next = action === 'up' ? i - 1 : action === 'down' ? i + 1 : i;
  if (action === 'remove') code.splice(i,1);
  else [code[i],code[next]] = [code[next],code[i]];
  invalidate();
  const li = $('program').children[Math.min(next,code.length - 1)];
  (li?.querySelector('[data-edit="' + action + '"]:enabled') || li?.querySelector('button:enabled') ||
    document.querySelector('.palette button')).focus({preventScroll:true});
}
function test(action) {
  if (!state.program.length) return feedback('Wähle zuerst einen Befehl für dein Programm.', 'error');
  if (!numbers()) return feedback('Trage bei A und B je eine ganze Trefferzahl von 0 bis 9 ein.', 'error');
  state.checked = action === 'check';
  if (action === 'step') {
    const previous = run(state.program,...numbers(),state.steps);
    state.steps = state.steps === state.program.length || previous.error ? 1 : state.steps + 1;
  } else state.steps = state.program.length;
  drawEditor();
  save();
}

document.querySelectorAll('.steps [data-stage]').forEach(tab => {
  tab.onclick = () => go(Number(tab.dataset.stage));
});
$('next').onclick = () => go(state.stage + 1);
$('again').onclick = () => {
  if (state.stage === 4) state.steps = 0;
  else {
    state.progress[state.stage] = 0;
    if (state.stage === 0) state.entry = '';
    if (state.stage === 2) state.triple = false;
  }
  draw();
  $('question').focus({preventScroll:true});
};
new ResizeObserver(connectUnits).observe(document.querySelector('.board'));
window.addEventListener('resize', connectUnits);
$('confirm').onclick = () => {
  $('reset').close();
  state = fresh();
  go(0);
};
$('program').onclick = event => {
  const btn = event.target.closest('[data-edit]');
  if (btn) edit(btn.dataset.edit, Number(btn.dataset.index));
};
$('activity').oninput = event => {
  const input = event.target;
  if (input.id === 'entry-number') {
    state.entry = input.value;
    feedback();
    save();
  } else if (input.id === 'a' || input.id === 'b') {
    state[input.id] = input.value;
    invalidate();
  }
};
$('activity').onsubmit = event => {
  event.preventDefault();
  if ($('entry-number').value !== '3') return feedback('Zähle die Basketbälle und gib die Anzahl als Ziffer ein.', 'error');
  state.entry = '';
  advance();
};
$('activity').onclick = event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'forward') return advance();
  if (action === 'wrong') {
    const hints = ['Die 3 liegt in A. Schau nach, ob sie auch schon auf der Anzeige steht.',
      'Das Speicherwerk bewahrt die 3 auf. Welches Werk verdoppelt sie?',
      'Das Steuerwerk holt immer nur den aktuellen Befehl. Wo steht die ganze Liste?',
      state.progress[3] === 2 ? 'Die Anzeigetafel zeigt Zahlen nur an. Wähle ein Speicherfach.'
        : 'So würdest du die 6 in C überschreiben. Du brauchst die Summe.'];
    feedback(hints[state.stage], 'error');
  } else if (action === 'swap') {
    state.triple = !state.triple;
    state.progress[2] = 0;
    draw();
    $('activity').querySelector('button').focus();
  } else if (action.startsWith('insert-')) {
    if (state.program.length >= 12) return feedback('Alle zwölf Zeilen sind belegt. Lösche einen Befehl mit ×.', 'error');
    state.program.push(action.slice(7));
    invalidate();
  } else test(action);
};
draw();
