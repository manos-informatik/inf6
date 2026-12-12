class VonNeumannTrainer {
  constructor() {
    this.storageKey = 'tc6-von-neumann-state-v1';
    this.defaultProgram = `in a
in b
ld a
add b
div 2
st e
out e
end`;

    this.components = [
      { id: 'memory', label: 'Speicherwerk' },
      { id: 'control', label: 'Steuerwerk' },
      { id: 'alu', label: 'Rechenwerk' },
      { id: 'io', label: 'Ein-/Ausgabewerk' },
      { id: 'bus', label: 'Bus-System' }
    ];
    this.componentOrder = ['alu', 'bus', 'memory', 'io', 'control'];

    this.functions = [
      { id: 'stores', expected: 'memory', text: 'Speichert Daten und Programme gemeinsam.' },
      { id: 'fetches', expected: 'control', text: 'Holt Befehle und steuert ihre Ausführung.' },
      { id: 'calculates', expected: 'alu', text: 'Führt Berechnungen und logische Operationen aus.' },
      { id: 'inputoutput', expected: 'io', text: 'Nimmt Eingaben an und gibt Ergebnisse aus.' },
      { id: 'connects', expected: 'bus', text: 'Überträgt Daten und Befehle zwischen den Bauteilen.' }
    ];
    this.functionOrder = ['inputoutput', 'connects', 'calculates', 'stores', 'fetches'];

    this.clozeItems = [
      { id: 'simple', answer: 'einfacher' },
      { id: 'flexible', answer: 'flexibler' },
      { id: 'program', answer: 'Programm' },
      { id: 'same', answer: 'gleichen' },
      { id: 'storage', answer: 'Speicherung' },
      { id: 'data', answer: 'Daten' }
    ];

    this.words = ['einfacher', 'flexibler', 'Programm', 'gleichen', 'Speicherung', 'Daten'];

    this.extensionTasks = [
      {
        id: 'double',
        level: 'Leicht',
        title: 'Verdoppler',
        text: 'Lies eine Zahl ein, verdopple sie und gib sie aus.',
        test: 'Teste mit Eingabe 7. Erwartete Ausgabe: 14.',
        expectedOutput: [14]
      },
      {
        id: 'average',
        level: 'Leicht',
        title: 'Durchschnitt von zwei Zahlen',
        text: 'Lies zwei Zahlen ein und gib ihren Durchschnitt aus.',
        test: 'Teste mit Eingaben 8 und 12. Erwartete Ausgabe: 10.',
        expectedOutput: [10]
      },
      {
        id: 'sum3',
        level: 'Mittel',
        title: 'Summe aus drei Zahlen',
        text: 'Lies drei Zahlen ein und gib ihre Summe aus.',
        test: 'Teste mit Eingaben 3, 4 und 5. Erwartete Ausgabe: 12.',
        expectedOutput: [12]
      },
      {
        id: 'diff2',
        level: 'Mittel',
        title: 'Differenz mal 2',
        text: 'Ziehe b von a ab, verdopple das Ergebnis und gib es aus.',
        test: 'Teste mit Eingaben 12 und 5. Erwartete Ausgabe: 14.',
        expectedOutput: [14]
      },
      {
        id: 'stored',
        level: 'Schwer',
        title: 'Zwischenergebnis nutzen',
        text: 'Speichere a + b in e, lade e erneut und addiere c.',
        test: 'Teste mit Eingaben 2, 8 und 10. Erwartete Ausgabe: 20.',
        expectedOutput: [20]
      },
      {
        id: 'fibonacci',
        level: 'Schwer',
        title: 'Erste 5 Fibonacci-Zahlen',
        text: 'Gib 0, 1, 1, 2 und 3 nacheinander aus.',
        test: 'Keine Eingabe nötig. Erwartete Ausgaben: 0, 1, 1, 2, 3.',
        expectedOutput: [0, 1, 1, 2, 3]
      }
    ];

    this.commandGlossary = [
      { command: 'in x', text: 'Wartet auf eine Eingabe und speichert die Zahl in Speicherzelle x, zum Beispiel in a.' },
      { command: 'ld x', text: 'Lädt den Wert aus Speicherzelle x in den Akku. Statt x darf auch direkt eine Zahl stehen.' },
      { command: 'st x', text: 'Speichert den aktuellen Akku-Wert in Speicherzelle x.' },
      { command: 'add x', text: 'Addiert x zum Akku. x kann eine Speicherzelle oder eine Zahl sein.' },
      { command: 'sub x', text: 'Zieht x vom Akku ab.' },
      { command: 'mul x', text: 'Multipliziert den Akku mit x.' },
      { command: 'div x', text: 'Teilt den Akku durch x. Division durch 0 ist nicht erlaubt.' },
      { command: 'out x', text: 'Gibt den Wert aus x aus. Mit out akku wird direkt der Akku ausgegeben.' },
      { command: 'end', text: 'Beendet das Programm.' }
    ];

    this.minAlgorithmSteps = 4;
    this.maxAlgorithmSteps = 24;
    this.vonNeumannBusCount = 1;
    this.modernBusCount = 4;

    this.state = this.createInitialState();
    this.selectedComponent = null;
    this.runTimer = null;
    this.bottleneckTimer = null;
    this.busMoveTimers = [];
    this.busMoveToken = 0;
    this.isRestoring = false;

    this.cacheElements();
    this.restoreSavedState();
    this.bindEvents();
    this.renderAll();
    this.saveState();
  }

  createInitialState() {
    return {
      version: 1,
      savedAt: new Date().toISOString(),
      assignments: {},
      task2Checked: false,
      task2Solved: false,
      clozeAnswers: {},
      task3Solved: false,
      task3Revealed: false,
      bottleneckAlgorithmSize: 12,
      bottleneckElapsed: 0,
      bottleneckVonNeumannDone: 0,
      bottleneckModernDone: 0,
      bottleneckVonNeumannFinishedAt: null,
      bottleneckModernFinishedAt: null,
      bottleneckRunning: false,
      activeTaskId: '',
      draft: '',
      taskPrograms: {},
      taskResults: {},
      completedTasks: [],
      simulator: this.createFreshSimulatorState()
    };
  }

  createFreshSimulatorState(program = '', inputDraft = '') {
    return {
      program,
      inputDraft,
      pendingInputCell: '',
      memory: this.createEmptyMemory(),
      output: [],
      pc: 0,
      activeLine: 0,
      ir: '-',
      acc: 0,
      alu: 'wartet',
      halted: false,
      error: '',
      lastChangedCell: '',
      busText: 'Der Bus wartet auf den nächsten Schritt.',
      busFrom: 'control',
      busTo: 'memory',
      busVisible: false
    };
  }

  createEmptyMemory() {
    return {
      a: 0,
      b: 0,
      c: 0,
      d: 0,
      e: 0,
      f: 0,
      g: 0,
      h: 0
    };
  }

  cacheElements() {
    this.componentBank = document.getElementById('componentBank');
    this.functionTargets = document.getElementById('functionTargets');
    this.task2Feedback = document.getElementById('task2Feedback');
    this.clozeText = document.getElementById('clozeText');
    this.task3Feedback = document.getElementById('task3Feedback');
    this.algorithmSlider = document.getElementById('algorithmSlider');
    this.algorithmCountLabel = document.getElementById('algorithmCountLabel');
    this.vnTime = document.getElementById('vnTime');
    this.modernTime = document.getElementById('modernTime');
    this.vnQueue = document.getElementById('vnQueue');
    this.modernQueue = document.getElementById('modernQueue');
    this.vnProgressText = document.getElementById('vnProgressText');
    this.modernProgressText = document.getElementById('modernProgressText');
    this.vnProgressBar = document.getElementById('vnProgressBar');
    this.modernProgressBar = document.getElementById('modernProgressBar');
    this.bottleneckStartBtn = document.getElementById('bottleneckStartBtn');
    this.bottleneckStopBtn = document.getElementById('bottleneckStopBtn');
    this.bottleneckResetBtn = document.getElementById('bottleneckResetBtn');
    this.task4Feedback = document.getElementById('task4Feedback');
    this.programEditor = document.getElementById('programEditor');
    this.inputQueue = document.getElementById('inputQueue');
    this.submitInputBtn = document.getElementById('submitInputBtn');
    this.inputHint = document.getElementById('inputHint');
    this.programLines = document.getElementById('programLines');
    this.memoryCells = document.getElementById('memoryCells');
    this.pcValue = document.getElementById('pcValue');
    this.irValue = document.getElementById('irValue');
    this.accValue = document.getElementById('accValue');
    this.aluValue = document.getElementById('aluValue');
    this.ioInputValue = document.getElementById('ioInputValue');
    this.ioOutputValue = document.getElementById('ioOutputValue');
    this.simFeedback = document.getElementById('simFeedback');
    this.busPacket = document.getElementById('busPacket');
    this.currentBusText = document.getElementById('currentBusText');
    this.extensionTasksContainer = document.getElementById('extensionTasks');
    this.activeTaskBox = document.getElementById('activeTaskBox');
    this.commandGlossaryList = document.getElementById('commandGlossaryList');
  }

  restoreSavedState() {
    const saved = Kurs.read(this.storageKey);
    const legacy = Kurs.read('tc6-progress-v2').pages?.['von-neumann']?.pageState;
    if (saved.simulator) this.applySerializableState(saved);
    else if (legacy?.simulator) this.applySerializableState(legacy);
  }

  bindEvents() {
    document.getElementById('task2Check').addEventListener('click', () => this.checkTask2());

    document.getElementById('task3Check').addEventListener('click', () => this.checkTask3());
    document.getElementById('task3Reveal').addEventListener('click', () => {
      this.state.task3Revealed = true;
      this.clozeItems.forEach((item) => {
        this.state.clozeAnswers[item.id] = item.answer;
      });
      this.renderTask3();
      this.saveState();
    });

    this.algorithmSlider.addEventListener('input', () => this.updateAlgorithmSize());
    this.bottleneckStartBtn.addEventListener('click', () => this.startBottleneckSimulation());
    this.bottleneckStopBtn.addEventListener('click', () => this.stopBottleneckSimulation('Simulation gestoppt.'));
    this.bottleneckResetBtn.addEventListener('click', () => this.resetBottleneckSimulation());

    this.programEditor.addEventListener('input', () => this.updateProgramFromEditor());
    this.inputQueue.addEventListener('input', () => this.updateInputsFromField());
    this.inputQueue.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.submitLiveInput();
      }
    });
    this.submitInputBtn.addEventListener('click', () => this.submitLiveInput());

    document.getElementById('loadExampleBtn').addEventListener('click', () => this.loadProgram(this.defaultProgram));
    document.getElementById('draftBtn').addEventListener('click', () => this.loadProgram(this.state.draft));
    document.getElementById('resetSimBtn').addEventListener('click', () => this.resetSimulation());
    document.getElementById('stepBtn').addEventListener('click', () => this.stepSimulation());
    document.getElementById('runBtn').addEventListener('click', () => this.startAutoRun());
    document.getElementById('stopBtn').addEventListener('click', () => this.stopAutoRun('Auto-Lauf gestoppt.'));

    const simulator = document.getElementById('simulator');
    document.querySelector('.jump').addEventListener('click', () => { simulator.open = true; });
    simulator.addEventListener('toggle', () => {
      if (!simulator.open) this.stopAutoRun('');
    });
    const busTask = document.getElementById('task4-card');
    busTask.addEventListener('toggle', () => {
      if (!busTask.open) this.stopBottleneckSimulation('');
    });
    document.getElementById('task2Reset').onclick = () => {
      this.selectedComponent = null;
      this.state.assignments = {};
      this.state.task2Checked = this.state.task2Solved = false;
      this.clearFeedback(this.task2Feedback);
      this.renderTask2();
      this.saveState();
    };
    document.getElementById('task3Reset').onclick = () => {
      this.state.clozeAnswers = {};
      this.state.task3Solved = this.state.task3Revealed = false;
      this.clearFeedback(this.task3Feedback);
      this.renderTask3();
      this.saveState();
    };

    window.addEventListener('pagehide', () => {
      this.stopAutoRun('');
      this.stopBottleneckSimulation('');
      this.saveState();
    });
  }

  renderAll() {
    this.renderTask2();
    this.renderTask3();
    this.renderTask4();
    this.renderSimulator();
    this.renderExtensionTasks();
    this.renderCommandGlossary();
  }

  renderTask2() {
    const active = document.activeElement?.dataset;
    document.getElementById('task2-card').classList.toggle('solved', this.state.task2Solved);
    this.componentBank.innerHTML = '';
    const assignedIds = new Set(Object.values(this.state.assignments));

    this.componentOrder
      .map((id) => this.components.find((component) => component.id === id))
      .filter(Boolean)
      .forEach((component) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'match-choice';
      button.textContent = component.label;
      button.dataset.component = component.id;
      button.setAttribute('aria-pressed', this.selectedComponent === component.id);

      if (this.selectedComponent === component.id) {
        button.classList.add('selected');
      }
      if (assignedIds.has(component.id)) {
        button.classList.add('used');
      }

      button.addEventListener('click', () => {
        this.selectedComponent = this.selectedComponent === component.id ? null : component.id;
        this.renderTask2();
      });

      this.componentBank.appendChild(button);
    });

    this.functionTargets.innerHTML = '';
    this.functionOrder
      .map((id) => this.functions.find((target) => target.id === id))
      .filter(Boolean)
      .forEach((target) => {
      const drop = document.createElement('button');
      drop.type = 'button';
      drop.className = 'drop-target';
      drop.dataset.target = target.id;

      const assignedComponent = this.components.find((component) => component.id === this.state.assignments[target.id]);
      drop.classList.toggle('filled', !!assignedComponent);
      if (this.state.task2Checked) {
        const isCorrect = assignedComponent?.id === target.expected;
        drop.classList.toggle('correct', isCorrect);
        drop.classList.toggle('incorrect', !isCorrect);
      }

      drop.innerHTML = `
        <span class="target-text">${target.text}</span>
        <span class="assigned-chip">${assignedComponent ? assignedComponent.label : 'noch frei'}</span>
      `;

      drop.addEventListener('click', () => this.assignComponent(target.id));
      this.functionTargets.appendChild(drop);
    });

    if (active?.component || active?.target) {
      const current = active.component ? this.componentBank.querySelector('[data-component="' + active.component + '"]')
        : this.functionTargets.querySelector('[data-target="' + active.target + '"]');
      current?.focus({ preventScroll: true });
    }
    if (this.state.task2Solved) {
      this.setFeedback(this.task2Feedback, 'Alle fünf Zuordnungen stimmen!', 'success');
    }
  }

  assignComponent(targetId) {
    if (!this.selectedComponent) {
      if (!this.state.assignments[targetId]) {
        this.setFeedback(this.task2Feedback, 'Wähle zuerst eine Komponente aus.', '');
      } else {
        delete this.state.assignments[targetId];
        this.state.task2Checked = false;
        this.state.task2Solved = false;
        this.clearFeedback(this.task2Feedback);
        this.renderTask2();
        this.saveState();
      }
      return;
    }

    Object.entries(this.state.assignments).forEach(([id, component]) => {
      if (component === this.selectedComponent) {
        delete this.state.assignments[id];
      }
    });

    this.state.assignments[targetId] = this.selectedComponent;
    this.selectedComponent = null;
    this.state.task2Checked = false;
    this.state.task2Solved = false;
    this.clearFeedback(this.task2Feedback);
    this.renderTask2();
    this.saveState();
  }

  checkTask2() {
    let correct = 0;
    this.functions.forEach((target) => {
      if (this.state.assignments[target.id] === target.expected) {
        correct += 1;
      }
    });

    this.state.task2Solved = correct === this.functions.length;
    this.state.task2Checked = true;

    if (this.state.task2Solved) {
      this.selectedComponent = null;
    } else {
      this.setFeedback(this.task2Feedback, `${correct} von ${this.functions.length} Zuordnungen stimmen. Schau dir die markierten Felder noch einmal an.`, 'error');
    }

    this.renderTask2();
    this.saveState();
  }

  renderTask3() {
    const task = document.getElementById('task3-card');
    task.classList.toggle('solved', this.state.task3Solved && !this.state.task3Revealed);
    this.clozeText.innerHTML = `
      <p>Mit einem gemeinsamen Speicher ist der Aufbau ${this.createSelect('simple')} als mit zwei getrennten Speichern.</p>
      <p>Er ist ${this.createSelect('flexible')} einsetzbar, da ein und dieselbe Maschine durch ein anderes ${this.createSelect('program')} völlig neue Aufgaben lösen kann.</p>
      <p>Daten und Programme werden im ${this.createSelect('same')} Speicher abgelegt, was die ${this.createSelect('storage')} und Anpassung erleichtert.</p>
      <p>Programme können ${this.createSelect('data')} lesen und verändern.</p>
    `;

    this.clozeText.querySelectorAll('select').forEach((select) => {
      select.addEventListener('change', () => {
        this.state.clozeAnswers[select.dataset.cloze] = select.value;
        this.state.task3Solved = this.state.task3Revealed = false;
        task.classList.remove('solved');
        select.classList.remove('correct', 'incorrect');
        this.clearFeedback(this.task3Feedback);
        this.saveState();
      });
    });

    if (this.state.task3Revealed || this.state.task3Solved) {
      this.checkTask3({ silent: true });
    }
  }

  createSelect(id) {
    const selected = this.state.clozeAnswers[id] || '';
    const options = [''].concat(this.words)
      .map((word) => {
        const label = word || 'Wort wählen';
        const isSelected = word === selected ? ' selected' : '';
        return `<option value="${word}"${isSelected}>${label}</option>`;
      })
      .join('');

    return `<select data-cloze="${id}" aria-label="Lücke ${this.clozeItems.findIndex(item => item.id === id) + 1}">${options}</select>`;
  }

  checkTask3(options = {}) {
    let correct = 0;
    this.clozeText.querySelectorAll('select').forEach((select) => {
      const item = this.clozeItems.find((entry) => entry.id === select.dataset.cloze);
      const isCorrect = select.value === item.answer;
      select.classList.toggle('correct', isCorrect);
      select.classList.toggle('incorrect', !isCorrect);
      if (isCorrect) {
        correct += 1;
      }
    });

    this.state.task3Solved = correct === this.clozeItems.length && !this.state.task3Revealed;
    document.getElementById('task3-card').classList.toggle('solved', this.state.task3Solved);
    if (this.state.task3Revealed) {
      this.setFeedback(this.task3Feedback, 'Du siehst die Lösung. Mit „Neu versuchen“ kannst du selbst üben.', '');
      return;
    }
    if (this.state.task3Solved) this.setFeedback(this.task3Feedback, 'Alle sechs Wörter passen!', 'success');

    if (!options.silent) {
      if (!this.state.task3Solved) {
        this.setFeedback(this.task3Feedback, `${correct} von ${this.clozeItems.length} Lücken sind richtig.`, 'error');
      }
      this.saveState();
    }
  }

  stopBottleneckSimulation(message) {
    this.clearBottleneckTimer();
    this.renderTask4();
    if (message) {
      this.setFeedback(this.task4Feedback, message, '');
    }
  }

  resetBottleneckSimulation() {
    this.stopBottleneckSimulation('');
    this.resetBottleneckCounters();
    this.renderTask4();
    this.saveState();
  }

  clearBottleneckTimer() {
    if (this.bottleneckTimer) {
      window.clearInterval(this.bottleneckTimer);
      this.bottleneckTimer = null;
    }
    this.state.bottleneckRunning = false;
  }

  renderTask4() {
    const steps = this.normalizeAlgorithmSize(this.state.bottleneckAlgorithmSize);
    const vnDone = Math.min(steps, Math.max(0, Number(this.state.bottleneckVonNeumannDone) || 0));
    const modernDone = Math.min(steps, Math.max(0, Number(this.state.bottleneckModernDone) || 0));
    const vnPercent = Math.round((vnDone / steps) * 100);
    const modernPercent = Math.round((modernDone / steps) * 100);

    this.algorithmSlider.value = String(steps);
    this.algorithmCountLabel.textContent = String(steps);
    const ticks = count => count === 1 ? '1 Takt' : count + ' Takte';
    this.vnTime.textContent = ticks(this.state.bottleneckVonNeumannFinishedAt || this.state.bottleneckElapsed);
    this.modernTime.textContent = ticks(this.state.bottleneckModernFinishedAt || this.state.bottleneckElapsed);
    this.vnProgressText.textContent = `${vnDone} von ${steps}`;
    this.modernProgressText.textContent = `${modernDone} von ${steps}`;
    this.vnProgressBar.style.width = `${vnPercent}%`;
    this.modernProgressBar.style.width = `${modernPercent}%`;
    this.bottleneckStartBtn.disabled = this.state.bottleneckRunning || (vnDone >= steps && modernDone >= steps);
    this.bottleneckStopBtn.disabled = !this.state.bottleneckRunning;

    this.renderAlgorithmQueue(this.vnQueue, steps, vnDone, this.vonNeumannBusCount);
    this.renderAlgorithmQueue(this.modernQueue, steps, modernDone, this.modernBusCount);

    document.getElementById('task4-card').classList.toggle('solved', vnDone === steps);
    this.bottleneckStartBtn.textContent = vnDone && vnDone < steps ? 'Fortsetzen' : 'Simulation starten';
    if (vnDone === steps) {
      const time = this.state.bottleneckModernFinishedAt;
      this.setFeedback(this.task4Feedback, `Ein Bus braucht ${steps} Takte, vier Busse brauchen ${time} ${time === 1 ? 'Takt' : 'Takte'}. Der gemeinsame Bus wird hier zum Flaschenhals.`, 'success');
    } else if (modernDone >= steps) {
      this.setFeedback(this.task4Feedback, 'Die vier Busse sind schon fertig. Wie viele Pakete warten noch beim einzelnen Bus?', '');
    } else {
      this.setFeedback(this.task4Feedback, 'Wie viele Takte brauchen die vier Busse für ' + steps + ' Pakete?', '');
    }
  }

  renderAlgorithmQueue(container, steps, done, activeWidth) {
    container.innerHTML = '';
    for (let index = 1; index <= steps; index += 1) {
      const item = document.createElement('span');
      item.className = 'algorithm-step';
      if (index <= done) {
        item.classList.add('done');
      } else if (this.state.bottleneckRunning && index <= done + activeWidth) {
        item.classList.add('active');
      }
      item.textContent = String(index);
      container.appendChild(item);
    }
  }

  updateAlgorithmSize() {
    this.clearBottleneckTimer();
    this.state.bottleneckAlgorithmSize = this.normalizeAlgorithmSize(this.algorithmSlider.value);
    this.resetBottleneckCounters();
    this.renderTask4();
    this.saveState();
  }

  startBottleneckSimulation() {
    const steps = this.normalizeAlgorithmSize(this.state.bottleneckAlgorithmSize);
    if (this.state.bottleneckRunning || this.state.bottleneckVonNeumannDone >= steps) {
      return;
    }

    this.state.bottleneckAlgorithmSize = steps;
    this.state.bottleneckRunning = true;
    this.renderTask4();
    this.saveState();

    this.bottleneckTimer = window.setInterval(() => this.tickBottleneckSimulation(), 800);
  }

  tickBottleneckSimulation() {
    const steps = this.normalizeAlgorithmSize(this.state.bottleneckAlgorithmSize);
    this.state.bottleneckElapsed += 1;
    this.state.bottleneckVonNeumannDone = Math.min(steps, this.state.bottleneckVonNeumannDone + this.vonNeumannBusCount);
    this.state.bottleneckModernDone = Math.min(steps, this.state.bottleneckModernDone + this.modernBusCount);

    if (this.state.bottleneckModernDone >= steps && !this.state.bottleneckModernFinishedAt) {
      this.state.bottleneckModernFinishedAt = this.state.bottleneckElapsed;
    }
    if (this.state.bottleneckVonNeumannDone >= steps && !this.state.bottleneckVonNeumannFinishedAt) {
      this.state.bottleneckVonNeumannFinishedAt = this.state.bottleneckElapsed;
    }

    if (this.state.bottleneckVonNeumannDone >= steps) {
      this.stopBottleneckSimulation('');
    }

    this.renderTask4();
    this.saveState();
  }

  resetBottleneckCounters() {
    this.state.bottleneckElapsed = 0;
    this.state.bottleneckVonNeumannDone = 0;
    this.state.bottleneckModernDone = 0;
    this.state.bottleneckVonNeumannFinishedAt = null;
    this.state.bottleneckModernFinishedAt = null;
    this.state.bottleneckRunning = false;
  }

  normalizeAlgorithmSize(rawValue) {
    const value = Number(rawValue);
    if (!Number.isFinite(value)) {
      return 12;
    }
    return Math.max(this.minAlgorithmSteps, Math.min(this.maxAlgorithmSteps, Math.floor(value)));
  }

  renderSimulator() {
    const sim = this.state.simulator;
    if (this.programEditor.value !== sim.program) this.programEditor.value = sim.program;
    document.getElementById('draftBtn').hidden = !this.state.draft || (!this.state.activeTaskId && this.state.draft === sim.program);
    this.inputQueue.value = sim.inputDraft || '';
    document.getElementById('inputPanel').hidden = !sim.pendingInputCell;
    document.getElementById('stepBtn').disabled = !!sim.pendingInputCell || sim.halted;
    this.updateRunButtons();
    this.inputQueue.disabled = !sim.pendingInputCell;
    this.submitInputBtn.disabled = !sim.pendingInputCell;
    this.inputQueue.placeholder = sim.pendingInputCell ? `Zahl für ${sim.pendingInputCell}` : 'Warte auf in ...';
    this.inputHint.textContent = sim.pendingInputCell
      ? `Eingabe für Speicherzelle ${sim.pendingInputCell}`
      : 'Bei einem in-Befehl fragt der Rechner hier nach einer Zahl.';
    this.pcValue.textContent = String(sim.pendingInputCell ? sim.activeLine : sim.pc);
    this.irValue.textContent = sim.ir || '-';
    this.accValue.textContent = String(sim.acc);
    this.aluValue.textContent = sim.alu || 'wartet';
    this.ioInputValue.textContent = sim.pendingInputCell ? `wartet auf ${sim.pendingInputCell}` : 'bereit';
    this.ioOutputValue.textContent = sim.output.length ? sim.output.join(', ') : '-';
    this.currentBusText.textContent = sim.busText;

    this.renderMemory();
    this.renderProgramLines();
    if (sim.busVisible) {
      this.moveBusPacket(sim.busFrom, sim.busTo, sim.ir && sim.ir !== '-' ? sim.ir : 'Bus');
    } else {
      this.hideBusPacket();
    }

    if (sim.error) this.setStatus(sim.error, 'error');
    else if (sim.halted && this.getActiveTask()) this.checkActiveTaskCompletion();
    else if (sim.halted) this.setStatus('Programm beendet.', 'success');
    else if (sim.pendingInputCell) this.setStatus(`Gib eine Zahl für ${sim.pendingInputCell} ein.`, '');
    else if (!sim.program.trim()) this.setStatus('Lade das Beispiel oder gib Befehle ein.', '');
    else this.setStatus(sim.pc ? 'Der Rechner hat „' + sim.ir + '“ ausgeführt.' : 'Bereit für den ersten Schritt.', '');
  }

  renderMemory() {
    const sim = this.state.simulator;
    this.memoryCells.innerHTML = '';
    Object.entries(sim.memory).forEach(([cell, value]) => {
      const item = document.createElement('div');
      item.className = 'memory-cell';
      if (cell === sim.lastChangedCell) {
        item.classList.add('changed');
      }
      const key = document.createElement('strong');
      key.textContent = cell;
      const number = document.createElement('span');
      number.textContent = value;
      item.append(key, number);
      this.memoryCells.appendChild(item);
    });
  }

  renderProgramLines() {
    const lines = this.parseProgram(this.state.simulator.program, { allowErrors: true });
    this.programLines.innerHTML = '';

    lines.forEach((line, index) => {
      const row = document.createElement('div');
      row.className = 'program-line';
      const activeIndex = this.state.simulator.activeLine;
      if (index === activeIndex && !this.state.simulator.halted) {
        row.classList.add('active');
      }
      const number = document.createElement('span');
      number.textContent = index;
      const command = document.createElement('span');
      command.textContent = line.raw;
      row.append(number, command);
      this.programLines.appendChild(row);
    });
    const row = this.programLines.querySelector('.active');
    if (row) this.programLines.scrollTop = row.offsetTop - this.programLines.offsetTop - 60;
  }

  renderExtensionTasks() {
    this.extensionTasksContainer.innerHTML = '';
    const levels = ['Leicht', 'Mittel', 'Schwer'];
    const completed = new Set(this.state.completedTasks);
    const activeTask = this.getActiveTask();

    const activeResult = activeTask ? this.state.taskResults[activeTask.id] : null;
    this.activeTaskBox.hidden = !activeTask;
    this.activeTaskBox.textContent = activeTask
      ? `${activeTask.title} · ${activeTask.text} ${activeTask.test}${activeResult?.length ? ` Letzte Ausgabe: ${activeResult.join(', ')}.` : ''}`
      : 'Keine Aufgabe ausgewählt.';

    levels.forEach((level) => {
      const tasks = this.extensionTasks.filter((task) => task.level === level);
      if (!tasks.length) {
        return;
      }

      const group = document.createElement('section');
      group.className = 'extension-level';
      group.innerHTML = `<h4 class="extension-level-title">${level}</h4>`;

      tasks.forEach((task) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'extension-task';
        button.classList.toggle('completed', completed.has(task.id));
        button.classList.toggle('current', this.state.activeTaskId === task.id);
        const result = this.state.taskResults[task.id];
        const resultLine = result?.length && result.every(Number.isFinite) ? `<small class="task-result">Letzte Ausgabe: ${result.join(', ')}</small>` : '';
        button.innerHTML = `
          <strong>${task.title}</strong>
          <span>${task.text}</span>
          <small>${task.test}</small>
          ${resultLine}
          <em>${completed.has(task.id) ? 'geschafft' : 'bearbeiten'}</em>
        `;
        button.addEventListener('click', () => this.selectExtensionTask(task.id));
        group.appendChild(button);
      });

      this.extensionTasksContainer.appendChild(group);
    });
  }

  selectExtensionTask(taskId) {
    const task = this.extensionTasks.find((entry) => entry.id === taskId);
    if (!task) {
      return;
    }

    this.saveCurrentTaskProgram();
    this.stopAutoRun('');
    this.state.activeTaskId = taskId;
    const program = this.state.taskPrograms[taskId];
    this.state.simulator = this.createFreshSimulatorState(typeof program === 'string' ? program : '');
    this.renderSimulator();
    this.renderExtensionTasks();
    this.programEditor.focus({ preventScroll: true });
    this.activeTaskBox.scrollIntoView({ block: 'start' });
    this.saveState();
  }

  saveCurrentTaskProgram() {
    if (!this.state.activeTaskId) {
      const current = this.state.simulator.program;
      if (current.trim() && current !== this.defaultProgram) this.state.draft = current;
      return;
    }
    this.state.taskPrograms[this.state.activeTaskId] = this.state.simulator.program;
  }

  getActiveTask() {
    return this.extensionTasks.find((task) => task.id === this.state.activeTaskId) || null;
  }

  // Dieselben Befehle wie in der Oberfläche mit verschiedenen Eingaben prüfen.
  testProgram(program, inputs, expected, requireIntermediate) {
    const sim = this.createFreshSimulatorState();
    let consumed = 0;
    let stored = false;
    let loaded = false;
    for (const instruction of this.parseProgram(program)) {
      if (sim.halted) break;
      this.executeInstruction(instruction, sim);
      if (sim.pendingInputCell) {
        if (consumed >= inputs.length) return false;
        sim.memory[sim.pendingInputCell] = inputs[consumed++];
        sim.pendingInputCell = '';
      }
      if (instruction.op === 'st' && instruction.arg === 'e') stored = sim.acc === inputs[0] + inputs[1];
      if (stored && instruction.op === 'ld' && instruction.arg === 'e') loaded = true;
    }
    return consumed === inputs.length && (!requireIntermediate || loaded)
      && sim.output.length === expected.length && sim.output.every((value, i) => value === expected[i]);
  }

  checkActiveTaskCompletion() {
    const task = this.getActiveTask();
    const sim = this.state.simulator;
    const cases = {
      double: [[[7], [14]], [[3], [6]], [[-2], [-4]]],
      average: [[[8, 12], [10]], [[3, 6], [4.5]], [[0, 0], [0]]],
      sum3: [[[3, 4, 5], [12]], [[1, 0, 2], [3]]],
      diff2: [[[12, 5], [14]], [[1, 4], [-6]]],
      stored: [[[2, 8, 10], [20]], [[4, 2, 1], [7]]],
      fibonacci: [[[], task.expectedOutput]]
    };
    let solved = false;
    try {
      solved = cases[task.id].every(([inputs, expected]) =>
        this.testProgram(sim.program, inputs, expected, task.id === 'stored'));
    } catch {
      // Eine andere Testeingabe kann z. B. eine Division durch null auslösen.
    }
    this.state.taskResults[task.id] = [...sim.output];
    if (solved && !this.state.completedTasks.includes(task.id)) this.state.completedTasks.push(task.id);
    this.setStatus(solved ? 'Aufgabe „' + task.title + '“ geschafft!' : 'Das Programm besteht noch nicht alle Tests. ' + task.test, solved ? 'success' : 'error');
    this.renderExtensionTasks();
  }

  renderCommandGlossary() {
    this.commandGlossaryList.innerHTML = '';
    this.commandGlossary.forEach((entry) => {
      const item = document.createElement('article');
      item.className = 'command-item';
      item.innerHTML = `<h3>${entry.command}</h3><p>${entry.text}</p>`;
      this.commandGlossaryList.appendChild(item);
    });
  }

  updateProgramFromEditor() {
    this.stopAutoRun('');
    this.state.simulator.program = this.programEditor.value;
    this.softResetMachineState();
    this.renderSimulator();
    this.renderExtensionTasks();
    this.saveState();
  }

  updateInputsFromField() {
    this.state.simulator.inputDraft = this.inputQueue.value;
    if (this.state.simulator.error && this.inputQueue.validity.valid && this.inputQueue.value) {
      this.state.simulator.error = '';
      this.setStatus('Übernimm die Zahl mit der Eingabetaste.', '');
    }
    this.saveState();
  }

  submitLiveInput() {
    const sim = this.state.simulator;
    if (!sim.pendingInputCell) {
      return;
    }

    const value = this.inputQueue.valueAsNumber;
    if (!Number.isFinite(value)) {
      sim.error = 'Bitte gib eine gültige Zahl ein.';
      this.renderSimulator();
      this.saveState();
      return;
    }

    const cell = sim.pendingInputCell;
    sim.memory[cell] = value;
    sim.lastChangedCell = cell;
    sim.pendingInputCell = '';
    sim.inputDraft = '';
    sim.activeLine = Math.max(0, sim.pc - 1);
    sim.error = '';
    sim.alu = 'Eingabe gespeichert';
    this.setBus(sim, 'io', 'memory', `Ein-/Ausgabe sendet ${value} über den Bus an Speicherzelle ${cell}.`);
    this.renderSimulator();
    document.getElementById('stepBtn').focus({ preventScroll: true });
    this.saveState();
  }

  loadProgram(program) {
    this.saveCurrentTaskProgram();
    this.stopAutoRun('');
    this.state.activeTaskId = '';
    this.state.simulator = this.createFreshSimulatorState(program);
    this.renderSimulator();
    this.renderExtensionTasks();
    this.saveState();
  }

  resetSimulation() {
    this.stopAutoRun('');
    this.state.simulator = this.createFreshSimulatorState(this.state.simulator.program);
    this.renderSimulator();
    this.saveState();
  }

  softResetMachineState() {
    const program = this.state.simulator.program;
    this.state.simulator = this.createFreshSimulatorState(program);
  }

  stepSimulation() {
    this.stopAutoRun('');
    this.executeStep();
  }

  updateRunButtons() {
    const sim = this.state.simulator;
    const run = document.getElementById('runBtn');
    run.hidden = !!this.runTimer;
    run.disabled = !!sim.pendingInputCell || sim.halted;
    document.getElementById('stopBtn').hidden = !this.runTimer;
  }

  startAutoRun() {
    if (this.runTimer) return;
    const tick = () => {
      this.executeStep();
      const sim = this.state.simulator;
      if (sim.pendingInputCell || sim.halted || sim.error) this.stopAutoRun('');
    };
    this.runTimer = window.setInterval(tick, 950);
    tick();
  }

  stopAutoRun(message) {
    window.clearInterval(this.runTimer);
    this.runTimer = null;
    this.updateRunButtons();
    if (message) this.setStatus(message, '');
  }

  executeStep() {
    const sim = this.state.simulator;
    if (sim.pendingInputCell) {
      this.setStatus(`Bitte zuerst eine Zahl für ${sim.pendingInputCell} eingeben.`, '');
      this.inputQueue.focus();
      return;
    }

    if (sim.halted) {
      this.setStatus('Das Programm ist bereits beendet. Setze zurück oder lade ein Beispiel.', 'success');
      return;
    }

    try {
      const program = this.parseProgram(sim.program);
      if (!program.length) {
        this.stopAutoRun('');
        this.setStatus('Schreibe zuerst einen Befehl oder lade das Beispiel.', 'error');
        this.programEditor.focus();
        return;
      }
      if (sim.pc < 0 || sim.pc >= program.length) {
        sim.halted = true;
        sim.ir = 'end';
        sim.busText = 'Kein weiterer Befehl vorhanden. Das Programm stoppt.';
        sim.busFrom = 'control';
        sim.busTo = 'control';
        this.renderSimulator();
        this.saveState();
        return;
      }

      const instruction = program[sim.pc];
      sim.activeLine = sim.pc;
      sim.ir = instruction.raw;
      sim.pc += 1;
      sim.lastChangedCell = '';
      this.executeInstruction(instruction);
    } catch (error) {
      sim.error = error.message || 'Das Programm konnte nicht ausgeführt werden.';
      sim.halted = true;
    }

    this.renderSimulator();
    if (this.state.simulator.pendingInputCell) {
      window.requestAnimationFrame(() => this.inputQueue.focus());
    }
    this.saveState();
  }

  executeInstruction(instruction, sim = this.state.simulator) {
    const op = instruction.op;
    const arg = instruction.arg;

    if (op === 'end') {
      if (arg) throw new Error('Hinter end darf kein Wert stehen.');
      sim.halted = true;
      sim.alu = 'Stopp';
      this.setBus(sim, 'control', 'control', 'Das Steuerwerk liest end. Das Programm stoppt.');
      return;
    }

    if (!arg && op !== 'end') {
      throw new Error(`Befehl "${op}" braucht einen Wert oder eine Speicherzelle.`);
    }

    switch (op) {
      case 'in': {
        const cell = this.requireCell(arg);
        sim.pendingInputCell = cell;
        sim.inputDraft = '';
        sim.alu = 'wartet auf Eingabe';
        this.setBus(sim, 'control', 'io', `Der Befehl ${instruction.raw} fordert eine Zahl für Speicherzelle ${cell} an.`);
        break;
      }
      case 'ld': {
        const value = this.resolveValue(sim, arg);
        sim.acc = value;
        sim.alu = `lade ${value}`;
        this.setBus(sim, this.isCell(arg) ? 'memory' : 'control', 'alu', `${arg} wird in den Akku geladen.`);
        break;
      }
      case 'st': {
        const cell = this.requireCell(arg);
        sim.memory[cell] = sim.acc;
        sim.lastChangedCell = cell;
        sim.alu = `speichere ${sim.acc}`;
        this.setBus(sim, 'alu', 'memory', `Der Akku sendet ${sim.acc} über den Bus an Speicherzelle ${cell}.`);
        break;
      }
      case 'add':
      case 'sub':
      case 'mul':
      case 'div': {
        const value = this.resolveValue(sim, arg);
        const before = sim.acc;
        if (op === 'add') {
          sim.acc += value;
          sim.alu = `${before} + ${value}`;
        }
        if (op === 'sub') {
          sim.acc -= value;
          sim.alu = `${before} - ${value}`;
        }
        if (op === 'mul') {
          sim.acc *= value;
          sim.alu = `${before} * ${value}`;
        }
        if (op === 'div') {
          if (value === 0) {
            throw new Error('Division durch 0 ist nicht erlaubt.');
          }
          sim.acc = before / value;
          sim.alu = `${before} / ${value}`;
        }
        if (!Number.isFinite(sim.acc)) {
          sim.acc = before;
          throw new Error('Das Ergebnis ist zu groß.');
        }
        this.setBus(sim, this.isCell(arg) ? 'memory' : 'control', 'alu', `Die ALU rechnet mit ${value}. Im Akku steht jetzt ${sim.acc}.`);
        break;
      }
      case 'out': {
        const value = arg === 'akku' ? sim.acc : this.resolveValue(sim, arg);
        sim.output.push(value);
        sim.alu = `Ausgabe ${value}`;
        this.setBus(sim, arg === 'akku' ? 'alu' : this.isCell(arg) ? 'memory' : 'control', 'io', `${value} wandert über den Bus zum Ausgaberegister.`);
        break;
      }
      default:
        throw new Error(`Unbekannter Befehl: ${op}`);
    }
  }

  setBus(sim, from, to, text) {
    sim.busFrom = from;
    sim.busTo = to;
    sim.busVisible = true;
    sim.busText = `Befehl geholt. ${text}`;
  }

  parseProgram(programText, options = {}) {
    const lines = programText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));

    const parsed = lines.map((line) => {
      const parts = line.split(/\s+/);
      const op = (parts[0] || '').toLowerCase();
      const arg = parts.slice(1).join(' ').toLowerCase();
      return { raw: line, op, arg };
    });

    if (!options.allowErrors) {
      parsed.forEach((instruction) => {
        const validOps = ['in', 'ld', 'st', 'add', 'sub', 'mul', 'div', 'out', 'end'];
        if (!validOps.includes(instruction.op)) {
          throw new Error(`Unbekannter Befehl: ${instruction.op}`);
        }
      });
    }

    return parsed;
  }

  resolveValue(sim, valueOrCell) {
    if (this.isCell(valueOrCell)) {
      return Number(sim.memory[valueOrCell]);
    }

    const value = Number(valueOrCell);
    if (!Number.isFinite(value)) {
      throw new Error(`"${valueOrCell}" ist keine Speicherzelle und keine Zahl.`);
    }
    return value;
  }

  requireCell(cell) {
    if (!this.isCell(cell)) {
      throw new Error(`"${cell}" ist keine gültige Speicherzelle. Nutze a bis h.`);
    }
    return cell;
  }

  isCell(value) {
    return /^[a-h]$/.test(value || '');
  }

  moveBusPacket(from, to, label) {
    const positions = {
      memory: { left: '45%', top: '42%' },
      control: { left: '55%', top: '20%' },
      alu: { left: '55%', top: '48%' },
      io: { left: '50%', top: '76%' },
      bus: { left: '50%', top: '50%' }
    };

    const start = positions[from] || positions.bus;
    const end = positions[to] || positions.bus;
    const center = positions.bus;

    document.querySelectorAll('.sim-unit').forEach((unit) => {
      unit.classList.toggle('active', unit.dataset.unit === from || unit.dataset.unit === to);
    });

    this.busPacket.textContent = label;
    this.busMoveTimers.forEach((timer) => window.clearTimeout(timer));
    this.busMoveTimers = [];
    const moveToken = (this.busMoveToken += 1);

    this.busPacket.style.transition = 'none';
    this.busPacket.style.opacity = '1';
    this.busPacket.style.left = start.left;
    this.busPacket.style.top = start.top;

    window.requestAnimationFrame(() => {
      if (moveToken !== this.busMoveToken) {
        return;
      }
      this.busPacket.style.transition = 'left 320ms linear, top 320ms linear, opacity 180ms ease';
      this.busPacket.style.left = center.left;
      this.busPacket.style.top = center.top;

      this.busMoveTimers.push(window.setTimeout(() => {
        if (moveToken !== this.busMoveToken) {
          return;
        }
        this.busPacket.style.left = end.left;
        this.busPacket.style.top = end.top;
        this.busMoveTimers.push(window.setTimeout(() => {
          if (moveToken === this.busMoveToken) this.busPacket.style.opacity = '0';
        }, 520));
      }, 330));
    });
  }

  hideBusPacket() {
    this.busMoveTimers.forEach((timer) => window.clearTimeout(timer));
    this.busMoveTimers = [];
    this.busMoveToken += 1;
    this.busPacket.textContent = '';
    this.busPacket.style.opacity = '0';
    document.querySelectorAll('.sim-unit').forEach((unit) => {
      unit.classList.remove('active');
    });
  }

  setFeedback(element, text, type) {
    Kurs.feedback(element, text, type);
  }

  clearFeedback(element) {
    Kurs.feedback(element, '');
  }

  setStatus(text, type) {
    Kurs.feedback(this.simFeedback, text, type);
  }

  buildSerializableState() {
    const taskPrograms = { ...this.state.taskPrograms };
    if (this.state.activeTaskId) {
      taskPrograms[this.state.activeTaskId] = this.programEditor?.value ?? this.state.simulator.program;
    }

    return {
      ...this.state,
      taskPrograms,
      savedAt: new Date().toISOString(),
      simulator: {
        ...this.state.simulator,
        program: this.programEditor?.value ?? this.state.simulator.program,
        inputDraft: this.inputQueue?.value ?? this.state.simulator.inputDraft
      }
    };
  }

  applySerializableState(savedState) {
    if (!savedState || typeof savedState !== 'object') {
      return;
    }

    this.isRestoring = true;
    const fresh = this.createInitialState();
    this.state = {
      ...fresh,
      ...savedState,
      assignments: savedState.assignments && typeof savedState.assignments === 'object' ? savedState.assignments : {},
      clozeAnswers: savedState.clozeAnswers && typeof savedState.clozeAnswers === 'object' ? savedState.clozeAnswers : {},
      taskPrograms: savedState.taskPrograms && typeof savedState.taskPrograms === 'object' ? savedState.taskPrograms : {},
      taskResults: savedState.taskResults && typeof savedState.taskResults === 'object' ? savedState.taskResults : {},
      completedTasks: Array.isArray(savedState.completedTasks) ? savedState.completedTasks : [],
      bottleneckHistory: Array.isArray(savedState.bottleneckHistory)
        ? savedState.bottleneckHistory.filter((entry) => Number.isFinite(Number(entry?.vnDone)) && Number.isFinite(Number(entry?.modernDone))).slice(-10)
        : [],
      simulator: {
        ...fresh.simulator,
        ...(savedState.simulator && typeof savedState.simulator === 'object' ? savedState.simulator : {})
      }
    };

    this.state.simulator.memory = {
      ...this.createEmptyMemory(),
      ...(this.state.simulator.memory && typeof this.state.simulator.memory === 'object' ? this.state.simulator.memory : {})
    };

    const sim = this.state.simulator;
    if (typeof sim.program !== 'string') sim.program = '';
    if (typeof this.state.draft !== 'string') this.state.draft = '';
    if (!Array.isArray(sim.output)) sim.output = [];
    if (!this.isCell(sim.pendingInputCell)) sim.pendingInputCell = '';
    if (!Number.isInteger(sim.pc) || sim.pc < 0) sim.pc = 0;
    if (typeof this.state.simulator.inputDraft !== 'string') {
      this.state.simulator.inputDraft = '';
    }
    if (typeof this.state.simulator.pendingInputCell !== 'string') {
      this.state.simulator.pendingInputCell = '';
    }
    this.state.bottleneckAlgorithmSize = this.normalizeAlgorithmSize(this.state.bottleneckAlgorithmSize);
    this.state.bottleneckElapsed = Math.max(0, Number(this.state.bottleneckElapsed) || 0);
    this.state.bottleneckVonNeumannDone = Math.min(this.state.bottleneckAlgorithmSize, Math.max(0, Number(this.state.bottleneckVonNeumannDone) || 0));
    this.state.bottleneckModernDone = Math.min(this.state.bottleneckAlgorithmSize, Math.max(0, Number(this.state.bottleneckModernDone) || 0));
    this.state.bottleneckVonNeumannFinishedAt = Number.isFinite(Number(this.state.bottleneckVonNeumannFinishedAt)) ? Number(this.state.bottleneckVonNeumannFinishedAt) : null;
    this.state.bottleneckModernFinishedAt = Number.isFinite(Number(this.state.bottleneckModernFinishedAt)) ? Number(this.state.bottleneckModernFinishedAt) : null;
    this.state.bottleneckRunning = false;
    Object.keys(this.state.taskResults).forEach((taskId) => {
      if (!Array.isArray(this.state.taskResults[taskId])) {
        delete this.state.taskResults[taskId];
      }
    });
    this.state.simulator.activeLine = Math.max(0, Number(this.state.simulator.activeLine) || 0);

    this.isRestoring = false;
  }

  saveState() {
    if (this.isRestoring) {
      return;
    }

    const state = this.buildSerializableState();
    this.state.savedAt = state.savedAt;

    Kurs.save(this.storageKey, state);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new VonNeumannTrainer();
});
