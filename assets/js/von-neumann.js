'use strict';

// Alle Aufgaben benutzen dieselbe Maschine. Ein leerer Platz ist keine Null.
const commands = {
  inA: { name: 'in a', meaning: 'Lies eine Zahl ein und speichere sie in Fach a.' },
  inB: { name: 'in b', meaning: 'Lies eine Zahl ein und speichere sie in Fach b.' },
  a:   { name: 'ld a', meaning: 'Kopiere den Wert aus Fach a in den Akku.' },
  b:   { name: 'ld b', meaning: 'Kopiere den Wert aus Fach b in den Akku.' },
  x2:  { name: 'mul 2', meaning: 'Verdopple die Zahl im Akku.' },
  x3:  { name: 'mul 3', meaning: 'Verdreifache die Zahl im Akku.' },
  put: { name: 'st c', meaning: 'Kopiere die Zahl aus dem Akku in Fach c.' },
  add: { name: 'add c', meaning: 'Addiere den Wert aus Fach c zur Zahl im Akku.' },
  out: { name: 'out akku', meaning: 'Zeige die Zahl aus dem Akku auf der Anzeigetafel.' }
};
const commandName = key => commands[key].name;
const keys = Object.keys(commands);
const goals = [5, 4, 7, 6];
const hits = [3, 2];
const maxLines = 14;
const tests = [[3, 1], [0, 4], [5, 0], [2, 3]];
const basketball = {
  labels: ['Anzahl der Zweier', 'Anzahl der Dreier'],
  example: '4 Zweier und 2 Dreier ergeben <strong>4 × 2 + 2 × 3 = 14 Punkte</strong>. Die Reihenfolge der Treffer spielt keine Rolle.',
  tip: 'Jeder Zweier zählt 2 Punkte, jeder Dreier 3. Berechne die Punkte für eine Gruppe und sichere sie in Fach c. Wie kannst du die Punkte der anderen Gruppe dazuzählen?',
  trial: [4, 2],
  total: (a, b) => 2 * a + 3 * b
};

const task = () => basketball;
const draft = () => state.main;
const shown = n => n ?? '–';
const $ = id => document.getElementById(id);
const storageKey = courseStorage['von-neumann'];

function run(program, steps = program.length, {initial, inputs, fetched = false} = {}) {
  const code = Machine.parse(program.map(commandName).join('\n'));
  const m = Machine.run(code,{initial, inputs, phases:steps * 2 + Number(fetched)});
  m.writes = m.output.length;
  m.out = m.output.at(-1);
  return m;
}

const lessons = [
  ['Wo bleiben die Zahlen?', 'Zähle die Bälle. Lies die Anzahl der Zweier mit „in a“ ein und danach die Anzahl der Dreier mit „in b“.'],
  ['Wer macht daraus Punkte?', 'Jeder Treffer zählt zwei Punkte. Die 3 liegt schon in Fach a. Führe die Befehle selbst aus.'],
  ['Wer holt den nächsten Befehl?', 'Diesmal sind es vier Treffer. Im Speicher liegt jetzt auch ein Programm. Das Steuerwerk holt immer einen Befehl und lässt ihn ausführen.'],
  ['Wie rettest du die 6?', 'Drei Treffer zählen je zwei Punkte. Dazu kommen fünf Bonuspunkte in Fach b. Im Akku ist nur Platz für eine Arbeitszahl.'],
  ['Wie viele Punkte hat dein Team?', 'Lies zuerst die Anzahl der Zweier mit „in a“ ein, dann die Anzahl der Dreier mit „in b“. Gib die Gesamtpunktzahl einmal aus.']
];
const glossary = [
  [0, 'Eingabewerk', 'Nimmt Daten an, zum Beispiel die Zahl, die du eintippst.'],
  [0, 'Speicherwerk', 'Speichert Daten und die Befehle des Programms. Die Buchstaben bezeichnen hier die Fächer für Zahlen.'],
  [0, 'Ausgabewerk', 'Gibt ein Ergebnis nach außen weiter, zum Beispiel an eine Anzeigetafel.'],
  [1, 'Rechenwerk', 'Im Rechenwerk arbeiten der Akku und die ALU zusammen.'],
  [1, 'Akku (Akkumulator)', 'Ein kleiner Speicher im Rechenwerk. Er merkt sich die Arbeitszahl, bis du sie durch einen neuen Wert ersetzt.'],
  [1, 'ALU (arithmetisch-logische Einheit)', 'Die ALU rechnet und vergleicht Zahlen. In diesem Modell schreibt sie das Ergebnis einer Rechnung in den Akku.'],
  [2, 'Befehlszähler', 'Zeigt die Nummer des nächsten Befehls. Bei „end“ bleibt der Zähler stehen. Ein Strich bedeutet, dass es keine nächste Zeile gibt.'],
  [2, 'Befehlsregister', 'Zeigt den zuletzt geholten Befehl. Er bleibt hier stehen, während der Rechner ihn ausführt.'],
  [2, 'Speicherfächer', 'Hier heißen die Plätze für Zahlen a bis h. Programm und Daten stehen im selben Speicher. Ein Strich kennzeichnet ein leeres Fach.'],
  [2, 'Steuerwerk', 'Holt den nächsten Befehl aus dem Speicher, entschlüsselt ihn und steuert die Ausführung.'],
  [2, 'Bus', 'Verbindet die Werke. Über diese Leitungen gelangen Befehle und Daten von einem Werk zum anderen.'],
  [2, 'Von-Neumann-Rechner', 'Programm und Daten liegen im selben Speicherwerk. Mit einem anderen Programm kann derselbe Rechner eine andere Aufgabe lösen.']
];
const bounded = (n, max) => Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
const inputValue = value => typeof value === 'string' && /^\d$/.test(value) ? value : '';

function loadProgram(saved) {
  const program = Array.isArray(saved?.program)
    ? saved.program.filter(op => keys.includes(op)).slice(0, maxLines) : [];
  // Vorher waren a und b schon vor dem ersten Befehl gefüllt.
  const legacy = !Array.isArray(saved?.inputs);
  if (legacy && program.length) {
    program.length = Math.min(program.length, maxLines - 2);
    program.unshift('inA', 'inB');
  }
  const inputs = legacy ? [] : saved.inputs.filter(n => Number.isInteger(n) && n >= 0 && n <= 9).slice(0, 2);
  return { program, inputs, pending: inputValue(saved?.pending),
    steps: legacy ? 0 : bounded(saved.steps, program.length),
    tip: saved?.tip === true, checked: saved?.checked === true };
}
function restore(saved = {}, legacy = {}) {
  const progress = goals.map((max, i) => bounded(saved.progress?.[i], max));
  // Der frühere erste Schritt hatte nur eine Eingabe und eine Ausgabe.
  if (!Array.isArray(saved.readings)) progress[0] = [0,1,1,5][progress[0]] ?? 0;
  return {
    stage: Number.isInteger(saved.stage) && saved.stage >= -1 && saved.stage <= 5 ? saved.stage : -1,
    intro: bounded(saved.intro, 3),
    progress,
    readings: hits.slice(0, progress[0]),
    entry: inputValue(saved.entry),
    triple: saved.triple === true,
    // Im bisherigen Speicherformat lag Aufgabe 5 direkt im Hauptobjekt.
    main: loadProgram(saved.main ?? saved),
    choice: practice.some(t => t.id === saved.choice) ? saved.choice : '',
    lab: newLab(saved.lab,legacy)
  };
}
const existing = Kurs.read(storageKey);
const upgraded = !Object.keys(existing).length;
let state = restore(upgraded ? Kurs.read('inf6-von-neumann-punkte-v1') : existing,
  upgraded ? Kurs.read('tc6-von-neumann-state-v1').taskPrograms : {});
const save = () => Kurs.save(storageKey, state);
const feedback = (text = '', type = '') => Kurs.feedback($('feedback'), text, type);
const button = (action, label, ghost = false) =>
  '<button class="btn' + (ghost ? ' ghost' : '') + '" data-action="' + action + '">' + label + '</button>';
const row = content => '<div class="action-row">' + content + '</div>';
const prompt = text => '<p class="prompt">' + text + '</p>';
const numberField = (id, label) => '<label>' + label + '<input type="number" id="' + id +
  '" inputmode="numeric" min="0" max="9" step="1" placeholder="0–9"></label>';

function setBoard(m, program = []) {
  const stage = state.stage === -1 ? 2 : state.stage;
  const lab = stage === 5;
  const full = stage >= 2;
  const current = m.fetched ? m.pos : m.pos - 1;
  const active = m.active.map(id => ['entry','display'].includes(id) ? 'io' : id);
  $('program-area').hidden = stage === 1;
  $('control').hidden = !full;
  $('alu').hidden = stage === 0;
  document.querySelector('.processor').hidden = stage === 0;
  $('bus').classList.toggle('named', full);
  $('bus').classList.toggle('transfer', active.length > 1);
  document.querySelectorAll('.unit').forEach(el => el.classList.toggle('active', active.includes(el.id)));
  for (const id of ['entry','display']) $(id).classList.toggle('transit',m.active.includes(id));
  $('cells').replaceChildren();
  const names = full ? Machine.cells : stage === 0 ? ['a','b'] : ['a'];
  names.forEach(cell => {
    const field = document.createElement('div');
    field.classList.toggle('touched', cell === m.touched);
    const key = document.createElement('b');
    key.textContent = cell;
    const value = document.createElement('strong');
    value.textContent = Machine.fmt(m.memory[cell]);
    field.append(key,value);
    $('cells').append(field);
  });
  const result = m.output.length ? sequence(m.output) : '–';
  $('acc').textContent = Machine.fmt(m.acc);
  $('operation').textContent = m.alu;
  $('out').textContent = result;
  const inputs = lab ? labWork().inputs : stage === 4 ? draft().inputs : state.readings;
  $('incoming').textContent = m.waiting ? 'Zahl für ' + m.waiting + ' …'
    : m.used ? sequence(inputs.slice(0, m.used))
    : m.memory.a == null ? 'bereit' : 'a = ' + m.memory.a + (m.memory.b == null ? '' : ' · b = ' + m.memory.b);
  const values = stage >= 1 ? ['Akku ' + Machine.fmt(m.acc)]
    : ['a = ' + Machine.fmt(m.memory.a), 'b = ' + Machine.fmt(m.memory.b)];
  if (full) values.unshift('Befehl ' + (m.ir || '–'));
  values.push('Ausgabe ' + result);
  $('summary').textContent = values.join(' · ');
  $('trace').textContent = m.trace;
  requestAnimationFrame(connectUnits);
  if (stage === 1) return;
  $('line').textContent = shown(m.pc);
  $('command').textContent = m.ir || '–';
  $('program-title').textContent = 'Programm';
  $('program').replaceChildren();
  program.forEach((op,i) => {
    const li = document.createElement('li');
    if (current === i) li.className = m.error ? 'fault' : 'current';
    const name = document.createElement('span');
    name.textContent = lab || stage === 0 ? op.raw : commandName(op);
    li.append(name);
    if (stage === 4) {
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
  if (lab) {
    const line = $('program').children[current];
    if (line) $('program').scrollTop = line.offsetTop - $('program').clientHeight / 2;
  }
}

// Die Anschlüsse liegen auch bei einem schmalen Fenster am jeweiligen Werk.
function connectUnits() {
  const box = document.querySelector('.board').getBoundingClientRect();
  if (!box.width) return;
  const rect = id => $(id).getBoundingClientRect();
  const mx = rect('memory');
  const top = rect('io').top - box.top;
  const x = box.width / 2;
  const ports = [];
  if (state.stage === 0) {
    ports.push(['memory', x, mx.bottom - box.top]);
  } else {
    ports.push(['memory', mx.right - box.left, mx.top + mx.height / 2 - box.top]);
    for (const id of ['control','alu']) {
      const r = rect(id);
      if (r.width) ports.push([id, r.left - box.left, r.top + r.height / 2 - box.top]);
    }
  }
  ports.push(['io',x,top]);
  function wires(pins) {
    if (pins.length < 2) return '';
    const ys = pins.map(p => p[2]);
    return 'M' + x + ' ' + Math.min(...ys) + 'V' + Math.max(...ys) +
      pins.map(([,left,y]) => 'M' + left + ' ' + y + 'H' + x).join('');
  }
  $('wires').setAttribute('d',wires(ports));
  $('flow').setAttribute('d',wires(ports.filter(([id]) => $(id).classList.contains('active'))));
}

function overview() {
  const program = ['a','x2','out'];
  const m = run(program, state.intro, {initial: {a:3}});
  const explanations = [
    'Das Eingabewerk hat die 3 in Fach a gespeichert. Jeder Treffer zählt zwei Punkte. Klicke auf „ld a“ und beobachte den Akku.',
    '„ld a“ kopiert die 3 aus Fach a in den Akku. Das ist der kleine Speicher im Rechenwerk. In Fach a bleibt die 3 stehen.',
    'Bei „mul 2“ berechnet die ALU im Rechenwerk 3 × 2 und schreibt die 6 in den Akku. Warum ist die Anzeige noch leer?',
    'Erst „out akku“ schickt die 6 an das Ausgabewerk. Das Publikum sieht jetzt die Punkte. In Fach a steht weiter die Anzahl der Treffer.'
  ];
  if (!state.intro) {
    m.active = ['memory'];
    m.trace = 'Die 3 in Fach a ist ein Datenwert. Die drei Befehle darunter bilden das Programm.';
  }
  setBoard(m, program);
  const labels = [...program.map(commandName), 'Beispiel wiederholen'];
  return `
    <h3>Wie läuft ein Befehl ab?</h3>
    <ol class="instruction-cycle">
      <li><strong>Holen</strong>Der Befehlszähler zeigt die nächste Zeile. Das Steuerwerk holt den Befehl aus dem Speicher ins Befehlsregister.</li>
      <li><strong>Entschlüsseln</strong>Das Steuerwerk liest zum Beispiel „mul 2“. Es beauftragt das Rechenwerk, mit 2 zu multiplizieren.</li>
      <li><strong>Ausführen</strong>Das Rechenwerk verdoppelt die Zahl im Akku. Dann holt das Steuerwerk den nächsten Befehl.</li>
    </ol>
    <div class="intro-example">
      <h3>Wie werden aus 3 Treffern 6 Punkte?</h3>
      <p aria-live="polite">${explanations[state.intro]}</p>
      ${button('demo', labels[state.intro], true)}
    </div>`;
}

function first(n) {
  const program = Machine.parse([commands.inA.name, commands.inB.name, 'out a', 'out b'].join('\n'));
  const m = Machine.run(program, {inputs: state.readings, phases: [2,4,4,4,6,8][n]});
  if (n < 2) {
    $('hits').lastElementChild.toggleAttribute('hidden', n === 1);
    $('hits').setAttribute('aria-label', n ? 'Zwei Treffer' : 'Drei Treffer');
    m.trace = (n ? 'Die 3 bleibt in Fach a. ' : '') + '„' + program[n].raw + '“ liest deine nächste Zahl ein.';
  }
  setBoard(m, program);
  $('sheet').textContent = 'Beobachte die Fächer a und b. Wann erscheinen die Zahlen auf der Anzeigetafel?';
  if (n < 2) return '<form id="read" class="action-row" novalidate>' +
    numberField('entry-number', basketball.labels[n]) + '<button class="btn">' + program[n].raw + '</button></form>';
  if (n === 2) return prompt('Beide Zahlen sind gespeichert. Was sieht das Publikum jetzt auf der Anzeigetafel?') +
    row(button('wrong', '3 und 2', true) + button('forward','Noch nichts',true));
  if (n === 3) return prompt('Zeige die Anzahl der Zweier aus Fach a an.') + row(button('forward',program[2].raw));
  if (n === 4) return prompt('Zeige jetzt die Anzahl der Dreier aus Fach b an.') + row(button('forward',program[3].raw));
  feedback('„in a“ und „in b“ speichern die Zahlen. „out a“ und „out b“ zeigen sie nacheinander an.', 'success');
  return '';
}

function second(n) {
  const program = ['a','x2','out'];
  const m = run(program, [0,1,2,2,3][n], {initial: {a:3}});
  const next = program[m.pos];
  if (!n) m.trace = 'Speicherwerk · Die 3 wartet in Fach a.';
  setBoard(m);
  $('sheet').textContent = 'Beobachte nach jedem Befehl, was sich ändert. Ein Strich steht für ein leeres Feld.';
  if (n === 0) return prompt('Kopiere die Trefferzahl aus Fach a in den Akku.') + row(button('forward',commandName(next)));
  if (n === 1) return prompt('Der Akku merkt sich die 3. Die ALU rechnet damit. Was ergibt das Doppelte?') + row(button('forward',commandName(next)));
  if (n === 2) return prompt('Warum steht in Fach a immer noch die 3?') +
    row(button('forward','Das Rechenwerk rechnet mit einer Kopie.',true) + button('wrong','Das Speicherwerk hat falsch gerechnet.',true));
  if (n === 3) return prompt('Die 6 ist berechnet. Zeige dem Publikum das Ergebnis.') + row(button('forward',commandName(next)));
  feedback('Drei Treffer ergeben sechs Punkte. Die ursprüngliche Trefferzahl bleibt in Fach a.', 'success');
  return '';
}

function third(n) {
  const program = ['a', state.triple ? 'x3' : 'x2', 'out'];
  const fetched = n < 6 && n % 2 === 1;
  const m = run(program, Math.floor(n / 2), {initial: {a:4}, fetched});
  if (!n) m.trace = 'Im Speicher stehen die Zahl 4 und drei Befehle.';
  setBoard(m, program);
  $('sheet').textContent = 'Vergleiche Zähler und Register. Der Zähler zeigt auf den nächsten Befehl, das Register enthält den gerade geholten.';
  if (n < 6) {
    const op = commands[program[m.pos]];
    return prompt(fetched ? 'Im Befehlsregister steht „' + op.name + '“. ' + op.meaning : 'Welcher Befehl kommt als Nächstes? Lies Zeile ' + (m.pos + 1) + '.') +
      row(button('forward', fetched ? 'Befehl ausführen' : 'Befehl holen'));
  }
  if (n === 6) return prompt('Wo lagen die Zahl 4 und der Befehl „' + commands[program[1]].name + '“ vor dem Start?') +
    row(button('wrong','Beide im Steuerwerk',true) + button('forward','Beide im Speicherwerk',true));
  feedback('Beim Von-Neumann-Rechner liegen Daten und Programm im selben Speicherwerk. Das Steuerwerk holt die Befehle der Reihe nach.', 'success');
  return row(button('swap',state.triple ? 'Mit „mul 2“ wiederholen' : 'Nur Zeile 2 ändern und „mul 3“ testen',true));
}

function fourth(n) {
  const program = n < 2 ? ['a','x2','b'] : ['a','x2','put','b','add','out'];
  const m = run(program, [2,3,2,3,4,5,6][n], {initial: {a:3,b:5}});
  setBoard(m, program);
  $('sheet').textContent = 'Wann geht die 6 verloren? In welchem Fach kannst du sie sichern?';
  if (n === 0) return prompt('Die ersten zwei Befehle sind fertig. Was passiert mit der 6, wenn du den Wert aus Fach b lädst? Vermute zuerst.') + row(button('forward',commands.b.name));
  if (n === 1) return prompt('Die 5 hat die 6 ersetzt. Gehe einen Schritt zurück und ergänze einen Befehl.') + row(button('forward','Zurück zur 6'));
  if (n === 2) return prompt('Wie sicherst du die 6, bevor „ld b“ sie im Akku ersetzt?') +
    row(button('wrong',commands.out.name,true) + button('forward',commands.put.name,true));
  if (n === 3) return prompt('Die 6 ist gesichert. Lade die fünf Bonuspunkte.') + row(button('forward',commands.b.name));
  if (n === 4) return prompt('Rechne die gesicherten Punkte dazu.') +
    row(button('forward',commands.add.name,true) + button('wrong',commands.put.name,true));
  if (n === 5) return prompt('Zeige die Summe auf der Anzeigetafel.') + row(button('forward',commands.out.name));
  feedback('6 + 5 = 11. Fach c hat das erste Ergebnis aufbewahrt, während das Rechenwerk die 5 geladen hat.', 'success');
  return '';
}

function editor() {
  const t = task();
  return '<p class="example">' + t.example + '</p>' +
    prompt(t.instruction || 'Baue dein Programm mit den Befehlen. Verschiebe sie bei Bedarf mit ↑ und ↓.') +
    '<div class="palette">' + keys.map(op => button('insert-' + op, commands[op].name, true)).join('') + '</div>' +
    '<p id="preview" aria-live="polite"></p>' +
    row(button('step','Einzelschritt',true) + button('start','Ausführen') + button('check','4 Tests starten',true)) +
    '<form id="live" class="action-row" novalidate hidden>' +
      numberField('value','<span id="request"></span>') + '<button class="btn">Übernehmen</button></form>' +
    '<div id="test-results"></div>' +
    '<details id="tip"><summary>Ich brauche einen Tipp</summary><p>' + t.tip + '</p></details>';
}

function inputProblem(program) {
  const reads = program.filter(op => op === 'inA' || op === 'inB');
  return reads.length === 2 && reads[0] === 'inA' && reads[1] === 'inB'
    ? '' : 'Lies genau zwei Zahlen ein. Nutze zuerst „in a“ und danach „in b“.';
}

function evaluateProgram(work, exercise) {
  const problem = inputProblem(work.program);
  return tests.map(([a,b]) => {
    const m = run(work.program, work.program.length, {inputs: [a,b]});
    const ok = !problem && !m.error && m.used === 2 && m.writes === 1 && m.out === exercise.total(a,b);
    const result = m.error ? 'Stopp in Zeile ' + (m.pos + 1) : m.waiting ? 'Eingabe fehlt'
      : m.writes > 1 ? 'mehrere Ausgaben' : shown(m.out);
    return { ok, text: 'a = ' + a + ', b = ' + b + ' → ' + result + (ok ? ' ✓' : ' · Ziel ' + exercise.total(a,b)) };
  });
}

function editorMachine() {
  const work = draft();
  return run(work.program, work.steps, {inputs: work.inputs});
}

function drawEditor() {
  const work = draft();
  const m = editorMachine();
  const problem = inputProblem(work.program);
  const waiting = !!m.waiting && m.waiting === ['a','b'][m.used];
  if (!work.steps) m.trace = 'Die Fächer sind leer. Teste mit ' + task().trial[0] + ' Zweiern und ' + task().trial[1] + ' Dreiern.';
  if (m.waiting && !waiting) m.trace = problem;
  $('live').hidden = !waiting;
  if (waiting) {
    $('request').textContent = m.ir + ' · ' + task().labels[m.used];
    $('value').value = work.pending;
  }
  for (const action of ['step','start']) {
    $('activity').querySelector('[data-action="' + action + '"]').disabled = waiting;
  }
  setBoard(m, work.program);
  $('preview').textContent = work.program.map(commandName).join(' → ');
  const results = work.checked ? evaluateProgram(work, task()) : [];
  $('test-results').replaceChildren();
  for (const result of results) {
    const line = document.createElement('span');
    line.className = result.ok ? 'success' : 'error';
    line.textContent = result.text;
    $('test-results').append(line);
  }
  const solved = results.length === tests.length && results.every(r => r.ok);
  if (work.checked) {
    const count = results.filter(r => r.ok).length;
    feedback(problem || (solved ? 'Alle vier Tests stimmen.'
      : count + ' von 4 Tests stimmen. Prüfe die erste Abweichung im Einzelschritt.'), solved ? 'success' : 'error');
  } else if (m.waiting) {
    feedback(waiting ? '' : problem, waiting ? '' : 'error');
  } else if (m.error) {
    feedback(m.trace,'error');
  } else if (work.steps && work.steps === work.program.length) {
    const target = task().total(...work.inputs);
    if (problem) feedback(problem, 'error');
    else if (!m.writes) feedback('Die Anzeigetafel ist leer. Welcher Befehl fehlt?', 'error');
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
  const extras = practice.map(passed);
  done.push(extras.every(Boolean));
  document.querySelectorAll('.steps [data-stage]').forEach(tab => {
    const i = Number(tab.dataset.stage);
    tab.classList.toggle('done', !!done[i]);
    if (i === state.stage) tab.setAttribute('aria-current','step');
    else tab.removeAttribute('aria-current');
    if (i >= 0 && i < 5) tab.querySelector('b').textContent = done[i] ? '✓' : i + 1;
  });
  const stage = state.stage;
  const index = practice.findIndex(t => t.id === state.choice);
  $('next').hidden = stage === 5 ? index < 0 || !extras[index] || index === practice.length - 1
    : stage !== -1 && !done[stage];
  $('next').textContent = stage === -1 ? 'Zum Einlesen →' : stage === 4 ? 'Weitere Aufgaben →'
    : stage === 5 ? 'Nächste Aufgabe →' : 'Weiter →';
}

function draw() {
  const i = state.stage;
  const n = state.progress[i];
  const intro = i === -1;
  const list = i === 5 && !state.choice;
  $('practice').hidden = !list;
  $('workspace').hidden = list;
  $('back-to-list').hidden = i !== 5;
  if (list) {
    listTasks();
    markProgress();
    save();
    return;
  }
  $('workspace').dataset.stage = i;
  $('workspace').classList.toggle('editing', i === 4);
  $('chapter').textContent = intro ? 'Übersicht' : i === 5 ? levels[Math.floor(practice.indexOf(labTask()) / 2)] + ' · Aufgabe ' + (practice.indexOf(labTask()) + 1)
    : 'Schritt ' + (i + 1) + ' von 5';
  $('question').textContent = intro ? 'Was ist ein Von-Neumann-Rechner?' : i === 5 ? labTask().title : lessons[i][0];
  $('context').textContent = intro
    ? 'In diesem Computermodell liegen Daten und Programmbefehle im selben Speicherwerk. Der Bus verbindet die Werke. Über seine Leitungen gelangen Daten und Befehle von einem Werk zum anderen.'
    : i === 5 ? labTask().text : lessons[i][1];
  $('record').hidden = intro || i >= 4;
  $('sheet-number').textContent = 'Aufgabe ' + (i + 1);
  $('hits').hidden = i !== 0 || n >= 2;
  $('again').hidden = i === 5 || (i < 4 && !n);
  $('again').textContent = i >= 4 ? 'Zum Programmanfang' : 'Noch einmal';
  $('glossary').innerHTML = glossary.filter(([from]) => intro || from <= i).map(([,name,meaning]) =>
    '<dt>' + name + '</dt><dd>' + meaning + '</dd>').join('');
  if (i === 5) $('glossary').innerHTML = labHelp.map(([cmd,meaning]) =>
    '<dt>' + cmd + '</dt><dd>' + meaning + '</dd>').join('') + $('glossary').innerHTML;
  if (i === 0) $('glossary').innerHTML += '<dt>in a / in b</dt><dd>Lies eine Zahl in das angegebene Fach ein.</dd>' +
    '<dt>out a / out b</dt><dd>Zeige die Zahl aus diesem Fach an.</dd>';
  if (i === 3 || i === 4) $('glossary').innerHTML += keys.map(key =>
    '<dt>' + commands[key].name + '</dt><dd>' + commands[key].meaning + '</dd>').join('');
  feedback();
  $('activity').innerHTML = [overview,first,second,third,fourth,editor,labEditor][i + 1](n);
  if ($('entry-number')) $('entry-number').value = state.entry;
  if (i === 5) bindLab();
  else if (i === 4) {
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

function go(i, list = false) {
  pauseLab();
  // Der freiwillige Videoreiter lässt den letzten Lernschritt im Speicher.
  const video = i === 'video';
  const player = $('video-player');
  // YouTube erst beim Öffnen laden und beim Wechsel den Ton stoppen.
  if (video && !player.hidden && !player.hasAttribute('src')) player.src = player.dataset.src;
  if (!video) player.removeAttribute('src');
  $('video').hidden = !video;
  document.querySelector('.restart').hidden = video;
  if (video) {
    $('workspace').hidden = $('practice').hidden = true;
    document.querySelector('.steps [aria-current]')?.removeAttribute('aria-current');
    $('video-tab').setAttribute('aria-current', 'page');
  } else {
    $('video-tab').removeAttribute('aria-current');
    if (list) state.choice = '';
    state.stage = i;
    draw();
  }
  const heading = video ? 'video-title' : $('workspace').hidden ? 'practice-title' : 'question';
  $(heading).focus({ preventScroll: true });
  document.querySelector('.steps').scrollIntoView({block:'start'});
}
function advance() {
  state.progress[state.stage]++;
  draw();
  ($('entry-number') || $('activity').querySelector('button') || $('next')).focus({preventScroll:true});
}
function rewindEditor() {
  draft().steps = 0;
  draft().inputs = [];
  draft().pending = '';
}
function invalidate() {
  rewindEditor();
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
  const work = draft();
  work.checked = action === 'check';
  if (action !== 'check') {
    const previous = editorMachine();
    if (work.steps === work.program.length || previous.error || previous.waiting) rewindEditor();
    work.steps = action === 'step' ? work.steps + 1 : work.program.length;
  }
  drawEditor();
  save();
  if (!$('live').hidden) $('value').focus();
}

document.querySelectorAll('.steps [data-stage]').forEach(tab => {
  tab.onclick = () => go(Number(tab.dataset.stage), tab.dataset.stage === '5');
});
// Lokalen Dateien fehlt der von YouTube benötigte HTTP-Referer (Fehler 153).
if (location.protocol === 'file:') {
  $('video-player').hidden = $('video-hint').hidden = true;
  $('video-local').hidden = false;
}
$('video-tab').onclick = () => go('video');
$('video-back').onclick = () => go(state.stage);
$('back-to-list').onclick = () => go(5, true);
$('next').onclick = () => {
  if (state.stage === 5) {
    state.choice = practice[practice.indexOf(labTask()) + 1].id;
    go(5);
  } else go(state.stage + 1, state.stage === 4);
};
$('again').onclick = () => {
  if (state.stage === 4) rewindEditor();
  else {
    state.progress[state.stage] = 0;
    if (state.stage === 0) {
      state.entry = '';
      state.readings = [];
    }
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
  } else if (state.stage === 4 && input.id === 'value') {
    draft().pending = input.value;
    feedback();
    save();
  }
};
$('activity').onsubmit = event => {
  if (state.stage === 4 && event.target.id === 'live') {
    event.preventDefault();
    if ($('live').hidden) return;
    const value = inputValue($('value').value);
    if (!value) return feedback('Gib eine ganze Zahl von 0 bis 9 ein.', 'error');
    draft().inputs.push(Number(value));
    draft().pending = '';
    draft().checked = false;
    drawEditor();
    save();
    if (!$('live').hidden) $('value').focus();
    else $('activity').querySelector('[data-action="step"]').focus({preventScroll:true});
    return;
  }
  if (event.target.id !== 'read') return;
  event.preventDefault();
  const value = $('entry-number').value;
  if (value !== String(hits[state.progress[0]])) return feedback('Zähle die Basketbälle und gib die Anzahl als Ziffer ein.', 'error');
  state.readings.push(Number(value));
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
    const hints = ['Die Zahlen liegen in a und b. Hast du schon einen „out“-Befehl ausgeführt?',
      'Das Speicherwerk bewahrt die 3 auf. Welches Werk verdoppelt sie?',
      'Das Steuerwerk holt immer nur den aktuellen Befehl. Wo steht die ganze Liste?',
      state.progress[3] === 2 ? 'Die Anzeigetafel zeigt Zahlen nur an. Wähle ein Speicherfach.'
        : 'So würdest du die 6 in Fach c überschreiben. Du brauchst die Summe.'];
    feedback(hints[state.stage], 'error');
  } else if (action === 'swap') {
    state.triple = !state.triple;
    state.progress[2] = 0;
    draw();
    $('activity').querySelector('button').focus();
  } else if (action.startsWith('insert-')) {
    if (draft().program.length >= maxLines) return feedback('Alle ' + maxLines + ' Zeilen sind belegt. Lösche einen Befehl mit ×.', 'error');
    draft().program.push(action.slice(7));
    invalidate();
  } else test(action);
};
draw();
