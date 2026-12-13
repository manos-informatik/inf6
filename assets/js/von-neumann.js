'use strict';

// Alle Aufgaben benutzen dieselbe Maschine. Ein leerer Platz ist keine Null.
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
const basketball = {
  labels: ['Anzahl der Zweier', 'Anzahl der Dreier'],
  example: '4 Zweier und 2 Dreier ergeben <strong>4 × 2 + 2 × 3 = 14 Punkte</strong>. Die Reihenfolge der Treffer spielt keine Rolle.',
  tip: 'Jeder Zweier zählt 2 Punkte, jeder Dreier 3. Berechne die Punkte für eine Gruppe und sichere sie in C. Wie kannst du die Punkte der anderen Gruppe dazuzählen?',
  trial: [4, 2],
  total: (a, b) => 2 * a + 3 * b
};

const practice = [
  {
    name: 'Fehlersuche',
    title: 'Wo fehlen die Punkte?',
    text: 'Jeder Treffer zählt zwei Punkte. B enthält die fertigen Bonuspunkte. Im Programm fehlt ein Befehl. Ergänze ihn an der richtigen Stelle.',
    labels: ['Anzahl der Treffer', 'Bonuspunkte'],
    example: 'Bei 3 Treffern und 5 Bonuspunkten soll die Anzeige <strong>11 Punkte</strong> zeigen.',
    instruction: 'Führe das Programm zuerst schrittweise aus. Füge den fehlenden Befehl hinzu und verschiebe ihn mit ↑.',
    tip: 'Beobachte Fach C nach „Lade B“. Wann greift das Programm wieder auf den Wert in C zu?',
    initial: ['a','x2','put','b','out'],
    trial: [3, 5],
    total: (a, b) => 2 * a + b
  },
  {
    name: 'Doppelrunde',
    title: 'Doppelte Punkte',
    text: 'In A und B stehen die Punkte aus zwei Runden. Addiere sie und verdopple anschließend die Summe. Gib das Ergebnis einmal aus.',
    labels: ['Runde 1', 'Runde 2'],
    example: 'Bei 4 und 3 Punkten erhält dein Team nach dem Verdoppeln <strong>14 Punkte</strong>.',
    tip: 'Du kannst auch eine Zahl in C sichern, mit der du noch nicht gerechnet hast.',
    trial: [4, 3],
    total: (a, b) => (a + b) * 2
  },
  {
    name: 'Schulfest',
    title: 'Wie viele Muffins sind es?',
    text: 'Eine große Schachtel enthält sechs Muffins, eine kleine drei. Gib die Gesamtzahl der Muffins einmal aus.',
    labels: ['Große Schachteln', 'Kleine Schachteln'],
    example: '2 große und 3 kleine Schachteln enthalten <strong>21 Muffins</strong>.',
    tip: 'Es gibt keinen Befehl „Mal 6“. Was passiert, wenn du eine Zahl zuerst verdoppelst und dann verdreifachst?',
    trial: [2, 3],
    total: (a, b) => 6 * a + 3 * b
  },
  {
    name: 'Knobelaufgabe',
    title: 'Fünf Karten pro Packung',
    text: 'In jeder Packung stecken fünf Sammelkarten. Dazu kommen lose Karten. Gib die Gesamtzahl der Karten einmal aus.',
    labels: ['Packungen', 'Lose Karten'],
    example: '3 Packungen und 2 lose Karten ergeben <strong>17 Karten</strong>.',
    tip: 'Die fünffache Zahl ist die vierfache Zahl plus die ursprüngliche Zahl. Du darfst C danach für ein neues Ergebnis verwenden.',
    trial: [3, 2],
    total: (a, b) => 5 * a + b
  }
];
const task = () => state.stage === 5 ? practice[state.choice] : basketball;
const draft = () => state.stage === 5 ? state.exercises[state.choice] : state.main;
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
const bounded = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
const inputValue = value => typeof value === 'string' && /^\d$/.test(value) ? value : '';

function loadProgram(saved, initial = []) {
  const program = Array.isArray(saved?.program)
    ? saved.program.filter(op => keys.includes(op)).slice(0, 12) : [...initial];
  return { program, a: inputValue(saved?.a), b: inputValue(saved?.b),
    steps: bounded(saved?.steps, program.length), tip: saved?.tip === true, checked: saved?.checked === true };
}
function restore(saved = {}) {
  return {
    stage: Number.isInteger(saved.stage) && saved.stage >= -1 && saved.stage <= 5 ? saved.stage : -1,
    intro: bounded(saved.intro, 3),
    progress: goals.map((max, i) => bounded(saved.progress?.[i], max)),
    entry: inputValue(saved.entry),
    triple: saved.triple === true,
    // Im bisherigen Speicherformat lag Aufgabe 5 direkt im Hauptobjekt.
    main: loadProgram(saved.main ?? saved),
    choice: bounded(saved.choice, practice.length - 1),
    exercises: practice.map((exercise, i) => loadProgram(saved.exercises?.[i], exercise.initial))
  };
}
let state = restore(Kurs.read(storageKey));
const save = () => Kurs.save(storageKey, state);
const feedback = (text = '', type = '') => Kurs.feedback($('feedback'), text, type);
const button = (action, label, ghost = false) =>
  '<button class="btn' + (ghost ? ' ghost' : '') + '" data-action="' + action + '">' + label + '</button>';
const row = content => '<div class="action-row">' + content + '</div>';
const prompt = text => '<p class="prompt">' + text + '</p>';
const numberField = (id, label) => '<label>' + label + '<input type="number" id="' + id +
  '" inputmode="numeric" min="0" max="9" step="1" placeholder="0–9"></label>';

function setBoard(m, program = [], fetched = false) {
  const stage = state.stage === -1 ? 2 : state.stage;
  const editing = stage >= 4;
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
  if (state.stage === 0 || state.stage === 1) {
    ends.push(pin('memory','bottom'));
    if (state.stage === 1) ends.push(pin('alu','bottom'));
  } else {
    const stacked = $('memory').getBoundingClientRect().bottom <= $('alu').getBoundingClientRect().top;
    ends.push(pin('memory',stacked ? 'right' : 'bottom'), pin('control','right'), pin('alu','right'));
  }
  const right = box.width - 8;
  const branches = ends.map(([x,top], i) => {
    const side = i >= 2 && state.stage !== 0 && state.stage !== 1 && (i > 2 || x > box.width * .8);
    return 'M' + x + ' ' + top + (side ? 'H' + right : '') + 'V' + y;
  });
  const start = Math.min(...ends.map(p=>p[0]));
  const end = state.stage === 0 || state.stage === 1 ? Math.max(...ends.map(p=>p[0])) : right;
  $('wires').setAttribute('d', branches.join(' ') + 'M' + start + ' ' + y + 'H' + end);
}

function overview() {
  const program = ['a','x2','out'];
  const m = run(program, 3, null, state.intro);
  const explanations = [
    'Die 3 ist ein Datenwert. „Lade A“, „Mal 2“ und „Ausgeben“ sind die Befehle des Programms.',
    'Das Steuerwerk holt „Lade A“. Die 3 gelangt über den Bus zum Rechenwerk.',
    'Das Rechenwerk verdoppelt die 3. Das Ergebnis ist 6.',
    'Das Ausgabewerk zeigt die 6 an. Mit anderen Befehlen kann derselbe Rechner eine andere Aufgabe lösen.'
  ];
  if (!state.intro) {
    m.active = ['memory'];
    m.trace = 'Im Speicherwerk liegen die Zahl 3 und die drei Befehle.';
  }
  setBoard(m, program);
  const labels = ['Beispiel starten', 'Verdoppeln', 'Ergebnis anzeigen', 'Beispiel wiederholen'];
  return '<div class="intro-example"><strong>Wie werden aus 3 Treffern 6 Punkte?</strong>' +
    '<p aria-live="polite">' + explanations[state.intro] + '</p>' + button('demo', labels[state.intro], true) + '</div>';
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
  const t = task();
  return '<div class="inputs">' +
    numberField('a','A · ' + t.labels[0]) + numberField('b','B · ' + t.labels[1]) + '</div>' +
    '<p class="example">' + t.example + '</p>' +
    prompt(t.instruction || 'Baue dein Programm mit den Befehlen. Verschiebe sie bei Bedarf mit ↑ und ↓.') +
    '<div class="palette">' + keys.map(op => button('insert-' + op, commands[op].name, true)).join('') + '</div>' +
    '<p id="preview" aria-live="polite"></p>' +
    row(button('step','Einzelschritt',true) + button('start','Ausführen') + button('check','4 Tests starten',true)) +
    '<div id="test-results"></div>' +
    '<details id="tip"><summary>Ich brauche einen Tipp</summary><p>' + t.tip + '</p></details>';
}

function evaluateProgram(work, exercise) {
  const results = tests.map(([a,b]) => {
    const m = run(work.program,a,b);
    const ok = !m.error && m.writes === 1 && m.out === exercise.total(a,b);
    const result = m.error ? 'Stopp in Zeile ' + (m.pos + 1) : m.writes > 1 ? 'mehrere Ausgaben' : shown(m.out);
    return { ok, text: 'A = ' + a + ', B = ' + b + ' → ' + result + (ok ? ' ✓' : ' · Ziel ' + exercise.total(a,b)) };
  });
  return results;
}

function numbers() {
  const values = [draft().a, draft().b];
  return values.every(v => /^\d$/.test(v)) ? values.map(Number) : null;
}

function drawEditor() {
  const data = numbers();
  const m = run(draft().program, ...(data || [null,null]), data ? draft().steps : 0);
  if (!m.pos && !m.error) m.trace = data ? 'Daten eingelesen. Dein Programm beginnt in Zeile 1.' : 'Teste zuerst mit A = ' + task().trial[0] + ' und B = ' + task().trial[1] + '.';
  setBoard(m, draft().program);
  $('preview').textContent = draft().program.length ? draft().program.map(op => commands[op].name).join(' → ') : '';
  const results = draft().checked ? evaluateProgram(draft(), task()) : [];
  $('test-results').replaceChildren();
  for (const result of results) {
    const line = document.createElement('span');
    line.className = result.ok ? 'success' : 'error';
    line.textContent = result.text;
    $('test-results').append(line);
  }
  const solved = results.length === tests.length && results.every(r => r.ok);
  if (draft().checked) {
    const count = results.filter(r => r.ok).length;
    feedback(solved ? 'Alle vier Tests stimmen.'
      : count + ' von 4 Tests stimmen. Prüfe die erste Abweichung im Einzelschritt.', solved ? 'success' : 'error');
  } else if (m.error) {
    feedback(m.trace,'error');
  } else if (draft().steps && draft().steps === draft().program.length) {
    const target = task().total(...data);
    if (!m.writes) feedback('Die Anzeigetafel ist leer. Welcher Befehl fehlt?', 'error');
    else if (m.writes !== 1) feedback('Gib nur das Gesamtergebnis aus.', 'error');
    else if (m.out !== target) feedback('Deine Ausgabe ist ' + m.out + '. Erwartet wird ' + target + '.', 'error');
    else feedback('Das Ergebnis stimmt für diese Eingabe. Teste nun mit weiteren Zahlen.', 'success');
  } else feedback();
  markProgress();
}

function completed(work, exercise) {
  return work.checked && evaluateProgram(work, exercise).every(r => r.ok);
}

function markProgress() {
  const done = goals.map((goal, i) => state.progress[i] === goal);
  done.push(completed(state.main, basketball));
  const extras = practice.map((t, i) => completed(state.exercises[i], t));
  done.push(extras.every(Boolean));
  document.querySelectorAll('.steps [data-stage]').forEach(tab => {
    const i = Number(tab.dataset.stage);
    tab.classList.toggle('done', !!done[i]);
    if (i === state.stage) tab.setAttribute('aria-current','step');
    else tab.removeAttribute('aria-current');
    if (i >= 0 && i < 5) tab.querySelector('b').textContent = done[i] ? '✓' : i + 1;
  });
  document.querySelectorAll('#practice button').forEach((btn, i) => {
    btn.classList.toggle('done',extras[i]);
    btn.setAttribute('aria-pressed', i === state.choice);
  });
  const stage = state.stage;
  $('next').hidden = stage === 5 ? !extras[state.choice] || state.choice === practice.length - 1
    : stage !== -1 && !done[stage];
  $('next').textContent = stage === -1 ? 'Zum Einlesen →' : stage === 4 ? 'Weitere Aufgaben →'
    : stage === 5 ? 'Nächste Aufgabe →' : 'Weiter →';
}

function draw() {
  const i = state.stage;
  const n = state.progress[i];
  const intro = i === -1;
  $('practice').hidden = i !== 5;
  $('workspace').dataset.stage = i;
  $('workspace').classList.toggle('editing', i >= 4);
  $('chapter').textContent = intro ? 'Übersicht' : i === 5 ? 'Zusatzaufgabe ' + (state.choice + 1) + ' von ' + practice.length
    : 'Schritt ' + (i + 1) + ' von 5';
  $('question').textContent = intro ? 'Was ist ein Von-Neumann-Rechner?' : i === 5 ? task().title : lessons[i][0];
  $('context').textContent = intro
    ? 'Das ist ein Modell dafür, wie ein Computer arbeitet. Im selben Speicher liegen Daten und die Befehle eines Programms. Das Steuerwerk holt die Befehle der Reihe nach und lässt sie ausführen.'
    : i === 5 ? task().text : lessons[i][1];
  $('record').hidden = intro || i >= 4;
  $('sheet-number').textContent = 'Aufgabe ' + (i + 1);
  $('hits').hidden = i !== 0 || n > 0;
  $('again').hidden = i < 4 && !n;
  $('again').textContent = i >= 4 ? 'Zum Programmanfang' : 'Noch einmal';
  $('glossary').innerHTML = glossary.filter(([from]) => intro || from <= i).map(([,name,meaning]) =>
    '<dt>' + name + '</dt><dd>' + meaning + '</dd>').join('');
  if (i >= 4) $('glossary').innerHTML += keys.map(key =>
    '<dt>' + commands[key].name + '</dt><dd>' + commands[key].meaning + '</dd>').join('');
  feedback();
  $('activity').innerHTML = [overview,first,second,third,fourth,editor,editor][i + 1](n);
  if ($('entry-number')) $('entry-number').value = state.entry;
  if (i >= 4) {
    $('a').value = draft().a;
    $('b').value = draft().b;
    $('tip').open = draft().tip;
    $('tip').ontoggle = event => {
      if (event.target !== $('tip')) return;
      draft().tip = event.target.open;
      save();
    };
    drawEditor();
  } else markProgress();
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
  draft().steps = 0;
  draft().checked = false;
  drawEditor();
  save();
}
function edit(action, i) {
  const code = draft().program;
  const next = action === 'up' ? i - 1 : action === 'down' ? i + 1 : i;
  if (action === 'remove') code.splice(i,1);
  else [code[i],code[next]] = [code[next],code[i]];
  invalidate();
  const li = $('program').children[Math.min(next,code.length - 1)];
  (li?.querySelector('[data-edit="' + action + '"]:enabled') || li?.querySelector('button:enabled') ||
    document.querySelector('.palette button')).focus({preventScroll:true});
}
function test(action) {
  if (!draft().program.length) return feedback('Wähle zuerst einen Befehl für dein Programm.', 'error');
  if (!numbers()) return feedback('Trage bei A und B je eine ganze Zahl von 0 bis 9 ein.', 'error');
  draft().checked = action === 'check';
  if (action === 'step') {
    const previous = run(draft().program,...numbers(),draft().steps);
    draft().steps = draft().steps === draft().program.length || previous.error ? 1 : draft().steps + 1;
  } else draft().steps = draft().program.length;
  drawEditor();
  save();
}

document.querySelectorAll('.steps [data-stage]').forEach(tab => {
  tab.onclick = () => go(Number(tab.dataset.stage));
});
practice.forEach((exercise, i) => {
  const btn = document.createElement('button');
  btn.className = 'btn ghost';
  btn.textContent = (i + 1) + ' · ' + exercise.name;
  btn.onclick = () => {
    state.choice = i;
    go(5);
  };
  $('practice').append(btn);
});
$('next').onclick = () => {
  if (state.stage === 5) {
    state.choice++;
    go(5);
  } else go(state.stage + 1);
};
$('again').onclick = () => {
  if (state.stage >= 4) draft().steps = 0;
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
  state = restore();
  go(-1);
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
    draft()[input.id] = input.value;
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
  if (action === 'demo') {
    state.intro = (state.intro + 1) % 4;
    draw();
    $('activity').querySelector('button').focus({preventScroll:true});
    return;
  }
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
    if (draft().program.length >= 12) return feedback('Alle zwölf Zeilen sind belegt. Lösche einen Befehl mit ×.', 'error');
    draft().program.push(action.slice(7));
    invalidate();
  } else test(action);
};
draw();
