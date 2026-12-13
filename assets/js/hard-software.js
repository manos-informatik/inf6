const element = id => document.getElementById(id);
const storageKey = courseStorage['hard-und-software'];
const saved = Kurs.read(storageKey);
const layers = [
  { id: 'app', title: 'Anwendersoftware', examples: 'Word, Firefox, Spotify', icon: 'M3 4h18v16H3zM3 9h18M7 6.5h1m2 0h1' },
  { id: 'os', title: 'Betriebssystem', examples: 'Windows, Linux, Android', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
  { id: 'driver', title: 'Treiber', examples: 'Drucker- und Soundtreiber', icon: 'M4 8h16l-4-4M20 16H4l4 4' },
  { id: 'hardware', title: 'Hardware', examples: 'Drucker, Lautsprecher, SSD', icon: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3' }
];
const validIndex = (index, options) => Number.isInteger(index) && options[index] ? index : 0;
const validList = value => Array.isArray(value) ? value : [];
const state = {
  scenario: validIndex(saved.scenario, scenarios),
  layer: validIndex(saved.layer, layers),
  exploredLayers: layers.map(l => l.id).filter(id => validList(saved.exploredLayers).includes(id)),
  currentMission: validIndex(saved.currentMission, missions),
  completedMissions: missions.map((_, i) => i).filter(i => validList(saved.completedMissions).includes(i)),
  compareSolved: !!saved.compareSolved,
  portQuizSolved: !!saved.portQuizSolved,
  compareSelections: { ...saved.compareSelections },
  portAnswers: { ...saved.portAnswers },
  answers: missions.map((_, i) => validList(saved.answers?.[i]))
};
const persist = () => Kurs.save(storageKey, state);
const names = layers.map(l => l.title);
const button = (label, action) => {
  const node = document.createElement('button');
  node.textContent = label;
  node.addEventListener('click', action);
  return node;
};

element('terms').innerHTML = glossary.map(entry =>
  '<dt>' + entry.term + '</dt><dd>' + entry.definition + '<small>' + entry.example + '</small></dd>'
).join('');

const scenarioButtons = scenarios.map((scenario, i) => button(scenario.label, () => {
  state.scenario = i;
  showStep(0);
}));
element('scenarios').append(...scenarioButtons);
const layerButtons = layers.map((layer, i) => {
  const node = button('', () => showStep(i));
  node.className = 'layer';
  node.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${layer.icon}"/></svg>
    <span><strong>${layer.title}</strong><small>${layer.examples}</small></span><span class="seen"></span>`;
  return node;
});
element('layersList').append(...layerButtons);

function showStep(index) {
  state.layer = index;
  const layer = layers[index];
  if (!state.exploredLayers.includes(layer.id)) state.exploredLayers.push(layer.id);
  scenarioButtons.forEach((node, i) => node.setAttribute('aria-pressed', state.scenario === i));
  layerButtons.forEach((node, i) => {
    node.setAttribute('aria-pressed', index === i);
    node.querySelector('.seen').textContent = state.exploredLayers.includes(layers[i].id) ? '✓' : '';
  });
  const step = scenarios[state.scenario].steps[index];
  const term = glossary.find(entry => entry.term === layer.title);
  element('step').innerHTML = `<span class="station-label">Schritt ${index + 1} von 4</span>
    <h3>${layer.title}</h3><p>${step.text}</p><p>${step.detail}</p>
    <details><summary>Was bedeutet „${layer.title}“?</summary><p>${term.definition}</p></details>`;
  element('previous').disabled = index === 0;
  element('next').textContent = index === 3 ? '↺ Von vorn' : 'Weiter →';
  element('layers').classList.toggle('solved', state.exploredLayers.length === 4);
  if (state.currentMission === 1) renderMission();
  persist();
}

element('previous').onclick = () => showStep(state.layer - 1);
element('next').onclick = () => showStep((state.layer + 1) % layers.length);

function mark(node, correct) {
  node.classList.toggle('right', correct === true);
  node.classList.toggle('wrong', correct === false);
  if (correct == null) node.removeAttribute('aria-invalid');
  else node.setAttribute('aria-invalid', !correct);
}

function selectBox(label, options, value, change) {
  const select = document.createElement('select');
  select.setAttribute('aria-label', label);
  select.add(new Option('Bitte wählen', ''));
  for (const option of options) select.add(new Option(option, option));
  select.value = options.includes(value) ? value : '';
  select.onchange = () => {
    mark(select, null);
    change(select.value);
    persist();
  };
  return select;
}

// Die Reihenfolge der Spalten entspricht den Schichten app, os und driver.
const comparison = [
  ['Aufgabe', 'Bei der Arbeit helfen', 'Den Computer verwalten', 'Ein Gerät ansteuern'],
  ['Beispiele', 'Word, Spotify, Firefox', 'Windows, Linux, Android', 'Drucker- und Grafiktreiber'],
  ['Wie nutzt du sie?', 'Direkt in der App', 'Z. B. in den Einstellungen', 'Läuft im Hintergrund'],
  ['Nächste Schicht', 'Betriebssystem', 'Treiber', 'Hardware']
];
function setupGrid({ id, section, solved, answers, items }) {
  const fields = [];
  const feedback = element(id + 'Feedback');
  const update = done => {
    element(section).classList.toggle('solved', done);
    state[solved] = done;
    persist();
  };
  for (const { parent, label, options, answer, key } of items) {
    const field = selectBox(label, options, state[solved] ? answer : answers[key], value => {
      answers[key] = value;
      update(false);
      Kurs.feedback(feedback, '');
    });
    fields.push({ field, answer, key });
    parent.append(field);
    answers[key] = field.value;
  }
  element(id + 'Check').onclick = () => {
    let count = 0;
    for (const { field, answer } of fields) {
      mark(field, field.value === answer);
      if (field.value === answer) count++;
    }
    const done = count === fields.length;
    const empty = fields.filter(({field}) => !field.value).length;
    update(done);
    Kurs.feedback(feedback, done ? 'Alle ' + count + ' Zuordnungen stimmen!' :
      count + ' von ' + fields.length + ' richtig. ' + (empty ? 'Noch offen: ' + empty + '.' : 'Ändere die markierten Antworten.'), done ? 'success' : 'error');
  };
  element(id + 'Reset').onclick = () => {
    for (const { field, key } of fields) {
      field.value = answers[key] = '';
      mark(field, null);
    }
    update(false);
    Kurs.feedback(feedback, '');
    fields[0].field.focus();
  };
  if (state[solved]) element(id + 'Check').click();
}

// Bereits gewählte Begriffe aus der älteren Vergleichstabelle weiterverwenden.
const previousOptions = [
  ['Ein Programm zum Arbeiten', 'Die Verwaltungssoftware des Computers', 'Ein Übersetzungsprogramm für Hardware'],
  ['Word, Spotify, Firefox', 'Windows, Linux, Android', 'Druckertreiber, Grafiktreiber'],
  ['Ja, ständig', 'Teilweise (Dateien verwalten, Einstellungen)', 'Nein, arbeitet im Hintergrund'],
  ['Betriebssystem + Treiber + Hardware', 'Hardware (wird direkt darauf installiert)', 'Betriebssystem + Hardware']
];
const comparisonItems = [];
layers.slice(0, 3).forEach(({ title, id }, i) => {
  const column = document.createElement('section');
  column.innerHTML = '<h3>' + title + '</h3>';
  comparison.forEach(([label, ...options], row) => {
    const parent = document.createElement('label');
    parent.textContent = label;
    column.append(parent);
    const key = row + ':' + id;
    const previous = previousOptions[row].indexOf(state.compareSelections[key]);
    if (previous !== -1) state.compareSelections[key] = options[previous];
    comparisonItems.push({ parent, label: title + ' – ' + label, options: options.slice().sort(), answer: options[i], key });
  });
  element('compareGrid').append(column);
});
setupGrid({ id: 'compare', section: 'compare', solved: 'compareSolved', answers: state.compareSelections, items: comparisonItems });

const portItems = [4, 0, 7, 9, 2, 6, 8, 3, 5, 1].map((portIndex, index) => {
  const port = ports[portIndex];
  const parent = document.createElement('label');
  parent.innerHTML = `<img src="../assets/images/ports/${port.id}.svg" alt="Anschluss ${index + 1}">`;
  element('portGrid').append(parent);
  return { parent, label: 'Anschluss ' + (index + 1), options: ports.map(p => p.label).sort(), answer: port.label, key: port.id };
});
setupGrid({ id: 'port', section: 'ports', solved: 'portQuizSolved', answers: state.portAnswers, items: portItems });

// Jede Mission behält ihre Antworten beim Wechsel zu einer anderen Aufgabe.
const exercise = element('exercise');
const message = element('missionFeedback');
const navigation = missions.map((mission, index) => {
  const node = button(index + 1, () => chooseMission(index));
  node.title = mission.title;
  return node;
});
element('missionButtons').append(...navigation);
let checks = [];

function chooseMission(index) {
  state.currentMission = index;
  renderMission();
  element('missionTitle').focus({ preventScroll: true });
  element('missions').scrollIntoView({ block: 'start' });
}

function updateMissionNav() {
  const done = state.completedMissions;
  navigation.forEach((node, i) => {
    node.setAttribute('aria-pressed', i === state.currentMission);
    node.classList.toggle('completed', done.includes(i));
    node.setAttribute('aria-label', 'Mission ' + (i + 1) + ' – ' + node.title + (done.includes(i) ? ', geschafft' : ''));
  });
  element('score').textContent = done.length + ' von ' + missions.length + ' geschafft';
  element('missions').classList.toggle('solved', done.length === missions.length);
  const completed = done.includes(state.currentMission);
  element('missionNext').hidden = !completed || done.length === missions.length;
  element('missionCheck').hidden = completed;
  element('missionReset').hidden = state.currentMission === 1;
  persist();
}

function changed(node) {
  mark(node, null);
  node.querySelector('.explanation')?.remove();
  Kurs.feedback(message, '');
  state.completedMissions = state.completedMissions.filter(i => i !== state.currentMission);
  updateMissionNav();
}

function renderMission() {
  const index = state.currentMission;
  const { title, text, data, format } = missions[index];
  const answers = state.answers[index];
  element('missionTitle').textContent = (index + 1) + '. ' + title;
  element('missionText').textContent = text;
  exercise.className = format;
  exercise.replaceChildren();
  checks = [];
  Kurs.feedback(message, '');

  function addSelect(parent, i, label, options, correct) {
    const field = selectBox(label, options.slice().sort(), answers[i], value => {
      answers[i] = value;
      changed(field);
    });
    parent.append(field);
    checks.push({ node: field, answered: () => !!field.value, correct: () => field.value === correct });
  }

  if (format === 'exploration') {
    const jump = button('Zum Schichtenmodell →', () => {
      element('layers').open = true;
      layerButtons[state.layer].focus();
      element('layers').scrollIntoView();
    });
    jump.className = 'btn ghost';
    exercise.append(state.exploredLayers.length + ' von 4 Schichten entdeckt', jump);
    checks.push({ node: exercise, answered: () => true, correct: () => state.exploredLayers.length === 4 });
  } else if (format === 'matching' || format === 'assignment') {
    const items = data.pairs || data.items;
    items.forEach((item, i) => {
      const row = document.createElement('label');
      row.textContent = item.left || item.label;
      const options = data.pairs ? items.map(pair => pair.right) : names;
      addSelect(row, i, row.textContent, options, item.right || layers.find(l => l.id === item.target).title);
      exercise.append(row);
    });
  } else if (format === 'cloze') {
    for (const segment of data.segments) {
      if (typeof segment === 'string') exercise.append(segment);
      else addSelect(exercise, segment.id, 'Lücke ' + (segment.id + 1), segment.options, segment.correct);
    }
  } else if (format === 'sorting') {
    if (answers.length !== layers.length || new Set(answers).size !== layers.length || !answers.every(id => data.correctOrder.includes(id))) {
      state.answers[index] = data.items.map(item => item.id);
      return renderMission();
    }
    answers.forEach((id, i) => {
      const row = document.createElement('div');
      const name = layers.find(layer => layer.id === id).title;
      row.append((i + 1) + '. ' + name);
      [-1, 1].forEach(direction => {
        const to = i + direction;
        const arrow = button(direction < 0 ? '↑' : '↓', () => {
          [answers[to], answers[i]] = [answers[i], answers[to]];
          changed(row);
          renderMission();
          const buttons = exercise.children[to].querySelectorAll('button');
          const preferred = buttons[direction < 0 ? 0 : 1];
          (preferred.disabled ? exercise.children[to].querySelector('button:enabled') : preferred).focus();
        });
        arrow.setAttribute('aria-label', name + (direction < 0 ? ' nach oben' : ' nach unten'));
        arrow.disabled = !answers[to];
        row.append(arrow);
      });
      exercise.append(row);
      checks.push({ node: row, answered: () => true, correct: () => id === data.correctOrder[i] });
    });
  } else if (format === 'scenario') {
    for (const i of [2, 0, 3, 1]) {
      const { id, label } = data.steps[i];
      const position = answers.indexOf(id);
      const node = button((position < 0 ? '–' : position + 1) + '  ' + label, () => {
        if (position === -1) answers.push(id);
        else answers.splice(position, 1);
        changed(node);
        renderMission();
        exercise.querySelector('[data-id="' + id + '"]').focus();
      });
      node.dataset.id = id;
      node.setAttribute('aria-pressed', position !== -1);
      exercise.append(node);
      checks.push({ node, answered: () => position !== -1, correct: () => data.correctOrder[position] === id });
    }
  } else {
    data.forEach((question, i) => {
      const group = document.createElement('fieldset');
      const legend = document.createElement('legend');
      legend.textContent = (i + 1) + '. ' + (question.question || question.statement);
      group.append(legend);
      const options = question.options || ['Richtig', 'Falsch'];
      const multiple = format === 'multiplechoice';
      const selected = () => validList(answers[i]);
      options.forEach((option, j) => {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = multiple ? 'checkbox' : 'radio';
        input.name = 'question-' + i;
        input.checked = multiple ? selected().includes(j) : answers[i] === j;
        input.onchange = () => {
          answers[i] = multiple ? (input.checked ? [...selected(), j] : selected().filter(n => n !== j)) : j;
          changed(group);
        };
        label.append(input, option.text || option);
        group.append(label);
      });
      exercise.append(group);
      checks.push({
        node: group, explanation: question.explanation,
        answered: () => multiple ? selected().length > 0 : Number.isInteger(answers[i]),
        correct: () => multiple ? options.every((option, j) => option.correct === selected().includes(j)) :
          answers[i] === (question.correct ?? (question.answer ? 0 : 1))
      });
    });
  }
  mark(exercise, null);
  updateMissionNav();
  if (state.completedMissions.includes(index)) {
    if (checks.every(item => item.answered())) checkMission();
    else Kurs.feedback(message, 'Diese Mission hast du schon geschafft.', 'success');
  }
}

function checkMission() {
  const index = state.currentMission;
  const mission = missions[index];
  const missing = checks.filter(check => !check.answered());
  const correct = checks.filter(check => check.correct()).length;
  for (const check of checks) {
    mark(check.node, check.correct());
    if (check.explanation && check.answered() && !check.correct() && !check.node.querySelector('.explanation')) {
      const text = document.createElement('p');
      text.className = 'explanation';
      text.textContent = check.explanation;
      check.node.append(text);
    }
  }
  const done = !missing.length && correct >= (mission.threshold || checks.length);
  if (done && !state.completedMissions.includes(index)) state.completedMissions.push(index);
  const score = mission.format === 'exploration' ? 'Alle Schichten entdeckt.' : correct + ' von ' + checks.length + ' richtig.';
  const hint = mission.format === 'exploration' ? 'Schau dir noch die übrigen Schichten an.' :
    missing.length ? 'Es fehlen noch ' + missing.length + ' Antworten.' : score + ' Überprüfe die markierten Stellen.';
  const success = state.completedMissions.length === missions.length ? 'Alle zehn Missionen geschafft!' : 'Mission geschafft!';
  Kurs.feedback(message, done ? success + ' ' + score : hint, done ? 'success' : 'error');
  updateMissionNav();
}

element('missionCheck').onclick = () => {
  checkMission();
  if (!element('missionNext').hidden) element('missionNext').focus({ preventScroll: true });
};
element('missionReset').onclick = () => {
  state.answers[state.currentMission] = [];
  changed(exercise);
  chooseMission(state.currentMission);
};
element('missionNext').onclick = () => {
  const todo = missions.map((_, i) => i).filter(i => !state.completedMissions.includes(i));
  chooseMission(todo.find(i => i > state.currentMission) ?? todo[0]);
};

showStep(state.layer);
renderMission();
