(() => {
  'use strict';

  const SIZE = 5;
  const STORAGE_KEY = 'inf6-grundstrukturen-v1';
  const SPEEDS = [1200, 850, 600, 380, 220];

  const DIR = {
    N: { name: 'Norden', arrow: '↑', rot: 0, dx: 0, dy: 1 },
    E: { name: 'Osten', arrow: '→', rot: 90, dx: 1, dy: 0 },
    S: { name: 'Süden', arrow: '↓', rot: 180, dx: 0, dy: -1 },
    W: { name: 'Westen', arrow: '←', rot: 270, dx: -1, dy: 0 }
  };
  const RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' };

  const inBounds = (x, y) => x >= 0 && x < SIZE && y >= 0 && y < SIZE;

  /* ------------------------------------------------------------------ */
  /* Ausführungsspur                                                      */
  /* ------------------------------------------------------------------ */

  function createTracer() {
    const steps = [];
    const robot = { x: 0, y: 0, dir: 'N' };
    const visited = ['0,0'];
    const vars = {};

    return {
      steps,
      robot,
      vars,
      add(node, lines, note, extra) {
        steps.push(Object.assign({
          node,
          lines: Array.isArray(lines) ? lines : [lines],
          edge: null,
          look: null,
          testStart: false,
          note,
          robot: { x: robot.x, y: robot.y, dir: robot.dir },
          visited: visited.slice(),
          vars: Object.keys(vars).length
            ? { pos: vars.pos ? vars.pos.slice() : null, start_pos: vars.start_pos ? vars.start_pos.slice() : null }
            : null
        }, extra || {}));
      },
      free() {
        const d = DIR[robot.dir];
        return inBounds(robot.x + d.dx, robot.y + d.dy);
      },
      ahead() {
        const d = DIR[robot.dir];
        return [robot.x + d.dx, robot.y + d.dy];
      },
      forward() {
        const d = DIR[robot.dir];
        robot.x += d.dx;
        robot.y += d.dy;
        visited.push(robot.x + ',' + robot.y);
      },
      turn() {
        robot.dir = RIGHT[robot.dir];
      },
      atStart() {
        return robot.x === 0 && robot.y === 0;
      }
    };
  }

  const posText = (x, y) => '(' + x + ', ' + y + ')';

  /* ------------------------------------------------------------------ */
  /* Flussdiagramm-Bausteine                                              */
  /* ------------------------------------------------------------------ */

  const nd = (id, kind, x, y, w, h, label) => ({ id, kind, x, y, w, h, label });

  /* ------------------------------------------------------------------ */
  /* Programm 1: Befehl (Sequenz)                                         */
  /* ------------------------------------------------------------------ */

  function buildBefehl() {
    const labelFor = (i) => (i % 5 === 0 ? 'Drehe rechts' : 'Laufe vorwärts');
    const items = [{ id: 'start', kind: 'start', label: 'Start', w: 110, h: 36 }];
    for (let i = 1; i <= 20; i++) {
      items.push({ id: 'c' + i, kind: 'action', label: labelFor(i), w: 150, h: 44 });
    }
    items.push({ id: 'end', kind: 'end', label: 'Ende', w: 110, h: 36 });

    const colX = [100, 280];
    const rowY = (r) => 40 + r * 76;
    const nodes = items.map((it, i) => {
      const row = Math.floor(i / 2);
      const col = row % 2 === 0 ? i % 2 : 1 - (i % 2);
      return nd(it.id, it.kind, colX[col], rowY(row), it.w, it.h, it.label);
    });

    const edges = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      if (a.y === b.y) {
        const right = b.x > a.x;
        edges.push({ id: 'e' + i, from: a.id + (right ? ':right' : ':left'), to: b.id + (right ? ':left' : ':right') });
      } else {
        edges.push({ id: 'e' + i, from: a.id + ':bottom', to: b.id + ':top' });
      }
    }

    const code = ['Start'];
    for (let i = 1; i <= 20; i++) code.push(labelFor(i));
    code.push('Ende');

    const t = createTracer();
    t.add('start', 0, 'Der Roboter startet unten links auf ' + posText(0, 0) + ' und schaut nach Norden.');
    for (let i = 1; i <= 20; i++) {
      if (i % 5 === 0) {
        t.turn();
        t.add('c' + i, i, 'Befehl ' + i + ': Drehe rechts. Der Roboter schaut jetzt nach ' + DIR[t.robot.dir].name + '.');
      } else {
        t.forward();
        t.add('c' + i, i, 'Befehl ' + i + ': Laufe vorwärts. Neue Position: ' + posText(t.robot.x, t.robot.y) + '.');
      }
    }
    t.add('end', 21, 'Alle 20 Befehle sind abgearbeitet. Der Roboter ist wieder am Start.');

    return {
      key: 'befehl',
      title: 'Befehl',
      kicker: 'Grundstruktur 1 · Sequenz',
      speech: 'Ein Befehl nach dem anderen - ganz ohne Abkürzung.',
      info: {
        title: 'Befehl (Sequenz)',
        text: 'Befehle werden der Reihe nach ausgeführt - Schritt für Schritt. Hier sind es 20 einzelne Befehle, damit der Roboter einmal außen herumläuft.',
        code: 'Befehl1\nBefehl2\nBefehl3'
      },
      flow: { width: 380, height: rowY(10) + 40, nodes, edges },
      code,
      steps: t.steps
    };
  }

  /* ------------------------------------------------------------------ */
  /* Programm 2: Verzweigung                                              */
  /* ------------------------------------------------------------------ */

  function buildVerzweigung() {
    const nodes = [
      nd('start', 'start', 190, 34, 110, 36, 'Start'),
      nd('wall', 'decision', 190, 122, 170, 62, 'Vor Wand?'),
      nd('turn', 'action', 380, 122, 150, 44, 'Drehe rechts'),
      nd('fwd', 'action', 190, 216, 150, 44, 'Laufe vorwärts'),
      nd('check', 'decision', 190, 312, 190, 66, 'Auf Startposition?'),
      nd('finalturn', 'action', 390, 312, 150, 44, 'Drehe rechts'),
      nd('end', 'end', 390, 392, 110, 36, 'Ende')
    ];

    const edges = [
      { id: 'e-start', from: 'start:bottom', to: 'wall:top' },
      { id: 'wall-ja', from: 'wall:right', to: 'turn:left', label: 'Ja', labelAt: [290, 111] },
      { id: 'wall-nein', from: 'wall:bottom', to: 'fwd:top', label: 'Nein', labelAt: [200, 178], anchor: 'start' },
      { id: 'e-fwd', from: 'fwd:bottom', to: 'check:top' },
      { id: 'e-turn', from: 'turn:bottom', to: [190, 262], via: [[380, 262]] },
      { id: 'check-ja', from: 'check:right', to: 'finalturn:left', label: 'Ja', labelAt: [300, 301] },
      { id: 'e-final', from: 'finalturn:bottom', to: 'end:top' },
      {
        id: 'check-nein',
        from: 'check:bottom',
        to: 'wall:left',
        via: [[190, 450], [32, 450], [32, 122]],
        label: 'Nein',
        labelAt: [200, 366],
        anchor: 'start'
      }
    ];

    const code = [
      'Start',
      'WENN vor Wand DANN',
      '    Drehe rechts',
      'SONST',
      '    Laufe vorwärts',
      'WENN auf Startposition DANN',
      '    Drehe rechts',
      '    Ende',
      'SONST',
      '    weiter bei Zeile 2'
    ];

    const t = createTracer();
    t.add('start', 0, 'Der Roboter startet unten links auf ' + posText(0, 0) + ' und schaut nach Norden.');

    for (let guard = 0; guard < 300; guard++) {
      const ahead = t.ahead();
      const wall = !t.free();
      t.add('wall', 1, wall
        ? 'Vor dem Roboter ist eine Wand - die Bedingung ist wahr.'
        : 'Vor dem Roboter ist das Feld ' + posText(ahead[0], ahead[1]) + ' frei - die Bedingung ist falsch.', {
        edge: wall ? 'wall-ja' : 'wall-nein',
        look: { x: ahead[0], y: ahead[1], wall: wall }
      });

      if (wall) {
        t.turn();
        t.add('turn', 2, 'DANN-Zweig: Drehe rechts. Der Roboter schaut jetzt nach ' + DIR[t.robot.dir].name + '.', { edge: 'wall-ja' });
      } else {
        t.forward();
        t.add('fwd', 4, 'SONST-Zweig: Laufe vorwärts auf ' + posText(t.robot.x, t.robot.y) + '.', { edge: 'wall-nein' });
      }

      const done = t.atStart();
      t.add('check', done ? [5] : [5, 9], done
        ? 'Der Roboter steht wieder auf der Startposition ' + posText(0, 0) + '.'
        : 'Noch nicht auf der Startposition - es geht oben bei Zeile 2 weiter.', {
        edge: done ? 'check-ja' : 'check-nein',
        testStart: true
      });

      if (done) {
        t.turn();
        t.add('finalturn', 6, 'Zum Schluss noch einmal nach rechts drehen: Der Roboter steht wieder genau in der Ausgangsstellung (Blick nach ' + DIR[t.robot.dir].name + ').', { edge: 'check-ja' });
        t.add('end', 7, 'Der Roboter ist wieder am Start und schaut nach Norden. Das Programm ist fertig.');
        break;
      }
    }

    return {
      key: 'verzweigung',
      title: 'Verzweigung',
      kicker: 'Grundstruktur 2 · Bedingung',
      speech: 'Zwei Wege - die Bedingung entscheidet, welcher genommen wird.',
      info: {
        title: 'Verzweigung (Bedingung)',
        text: 'Der Ablauf hängt von einer Bedingung ab - es gibt mindestens zwei mögliche Wege. Achte im Flussdiagramm auf die gelbe Raute und den Pfeil, der gerade leuchtet.',
        code: 'WENN (Bedingung) DANN\n    Aktion 1\nSONST\n    Aktion 2'
      },
      flow: { width: 500, height: 490, nodes, edges },
      code,
      steps: t.steps
    };
  }

  /* ------------------------------------------------------------------ */
  /* Programm 3: Schleife                                                 */
  /* ------------------------------------------------------------------ */

  function buildSchleife() {
    const nodes = [
      nd('start', 'start', 190, 32, 110, 36, 'Start'),
      nd('fwd0', 'action', 190, 104, 150, 44, 'Laufe vorwärts'),
      nd('cond', 'decision', 190, 196, 190, 68, 'Auf Startposition?'),
      nd('finalturn', 'action', 390, 196, 150, 44, 'Drehe rechts'),
      nd('end', 'end', 390, 104, 110, 36, 'Ende'),
      nd('wall', 'decision', 190, 300, 170, 62, 'Vor Wand?'),
      nd('turn', 'action', 380, 300, 150, 44, 'Drehe rechts'),
      nd('fwd', 'action', 190, 392, 150, 44, 'Laufe vorwärts')
    ];

    const edges = [
      { id: 'e-start', from: 'start:bottom', to: 'fwd0:top' },
      { id: 'e-fwd0', from: 'fwd0:bottom', to: 'cond:top' },
      { id: 'cond-ja', from: 'cond:right', to: 'finalturn:left', label: 'Ja', labelAt: [300, 185] },
      { id: 'e-final', from: 'finalturn:top', to: 'end:bottom' },
      { id: 'cond-nein', from: 'cond:bottom', to: 'wall:top', label: 'Nein', labelAt: [200, 252], anchor: 'start' },
      { id: 'wall-ja', from: 'wall:right', to: 'turn:left', label: 'Ja', labelAt: [290, 289] },
      { id: 'wall-nein', from: 'wall:bottom', to: 'fwd:top', label: 'Nein', labelAt: [200, 354], anchor: 'start' },
      { id: 'e-back', from: 'fwd:bottom', to: 'cond:left', via: [[190, 452], [32, 452], [32, 196]] },
      { id: 'e-turn', from: 'turn:bottom', to: [190, 432], via: [[380, 432]] }
    ];

    const code = [
      'Start',
      'Laufe vorwärts',
      'SOLANGE nicht auf Startposition WIEDERHOLE',
      '    WENN vor Wand DANN',
      '        Drehe rechts',
      '    SONST',
      '        Laufe vorwärts',
      'Drehe rechts',
      'Ende'
    ];

    const t = createTracer();
    t.add('start', 0, 'Der Roboter startet unten links auf ' + posText(0, 0) + ' und schaut nach Norden.');
    t.forward();
    t.add('fwd0', 1, 'Ein Schritt vor die Schleife: Der Roboter verlässt die Startposition.');

    for (let guard = 0; guard < 300; guard++) {
      const done = t.atStart();
      t.add('cond', 2, done
        ? 'Der Roboter steht wieder auf der Startposition - die Schleife endet.'
        : 'Der Roboter ist noch nicht am Start - die Schleife läuft weiter.', {
        edge: done ? 'cond-ja' : 'cond-nein',
        testStart: true
      });
      if (done) {
        t.turn();
        t.add('finalturn', 7, 'Zum Schluss noch einmal nach rechts drehen: Der Roboter steht wieder genau in der Ausgangsstellung (Blick nach ' + DIR[t.robot.dir].name + ').', { edge: 'cond-ja' });
        t.add('end', 8, 'Die Schleife ist beendet. Der Roboter steht wieder am Start und schaut nach Norden.');
        break;
      }

      const ahead = t.ahead();
      const wall = !t.free();
      t.add('wall', 3, wall
        ? 'Vor dem Roboter ist eine Wand - die Bedingung ist wahr.'
        : 'Vor dem Roboter ist das Feld ' + posText(ahead[0], ahead[1]) + ' frei - die Bedingung ist falsch.', {
        edge: wall ? 'wall-ja' : 'wall-nein',
        look: { x: ahead[0], y: ahead[1], wall: wall }
      });

      if (wall) {
        t.turn();
        t.add('turn', 4, 'DANN-Zweig: Drehe rechts. Der Roboter schaut jetzt nach ' + DIR[t.robot.dir].name + '.', { edge: 'wall-ja' });
      } else {
        t.forward();
        t.add('fwd', 6, 'SONST-Zweig: Laufe vorwärts auf ' + posText(t.robot.x, t.robot.y) + '.', { edge: 'wall-nein' });
      }
    }

    return {
      key: 'schleife',
      title: 'Schleife',
      kicker: 'Grundstruktur 3 · Wiederholung',
      speech: 'Dieselben Befehle - aber nur noch einmal aufgeschrieben.',
      info: {
        title: 'Schleife (Wiederholung)',
        text: 'Ein Befehl oder eine Befehlsgruppe wird mehrfach ausgeführt - solange eine Bedingung erfüllt ist. Vergleiche das kurze Programm hier mit den 20 Befehlen bei der Sequenz.',
        code: 'SOLANGE (Bedingung) WIEDERHOLE\n    Aktion'
      },
      flow: { width: 500, height: 492, nodes, edges },
      code,
      steps: t.steps
    };
  }

  /* ------------------------------------------------------------------ */
  /* Programm 4: Variable                                                 */
  /* ------------------------------------------------------------------ */

  function buildVariable() {
    const nodes = [
      nd('start', 'start', 195, 30, 110, 36, 'Start'),
      nd('v1', 'action', 195, 96, 200, 42, '«start_pos» = (0, 0)'),
      nd('v2', 'action', 195, 162, 200, 42, '«pos» = (0, 0)'),
      nd('fwd0', 'action', 195, 228, 200, 42, 'Laufe vorwärts'),
      nd('upd0', 'action', 195, 296, 200, 44, '«pos» = aktuelle Position'),
      nd('cond', 'decision', 195, 388, 190, 70, '«pos» != «start_pos» ?'),
      nd('finalturn', 'action', 400, 388, 150, 44, 'Drehe rechts'),
      nd('end', 'end', 400, 300, 110, 36, 'Ende'),
      nd('wall', 'decision', 195, 490, 170, 62, 'Vor Wand?'),
      nd('turn', 'action', 385, 490, 150, 44, 'Drehe rechts'),
      nd('fwd', 'action', 195, 580, 200, 42, 'Laufe vorwärts'),
      nd('upd', 'action', 195, 652, 200, 44, '«pos» = aktuelle Position')
    ];

    const edges = [
      { id: 'e1', from: 'start:bottom', to: 'v1:top' },
      { id: 'e2', from: 'v1:bottom', to: 'v2:top' },
      { id: 'e3', from: 'v2:bottom', to: 'fwd0:top' },
      { id: 'e4', from: 'fwd0:bottom', to: 'upd0:top' },
      { id: 'e5', from: 'upd0:bottom', to: 'cond:top' },
      { id: 'cond-nein', from: 'cond:right', to: 'finalturn:left', label: 'Nein', labelAt: [308, 377] },
      { id: 'e-final', from: 'finalturn:top', to: 'end:bottom' },
      { id: 'cond-ja', from: 'cond:bottom', to: 'wall:top', label: 'Ja', labelAt: [205, 442], anchor: 'start' },
      { id: 'wall-ja', from: 'wall:right', to: 'turn:left', label: 'Ja', labelAt: [295, 479] },
      { id: 'wall-nein', from: 'wall:bottom', to: 'fwd:top', label: 'Nein', labelAt: [205, 542], anchor: 'start' },
      { id: 'e6', from: 'fwd:bottom', to: 'upd:top' },
      { id: 'e-turn', from: 'turn:bottom', to: [195, 616], via: [[385, 616]] },
      { id: 'e-back', from: 'upd:bottom', to: 'cond:left', via: [[195, 712], [32, 712], [32, 388]] }
    ];

    const code = [
      'Start',
      'variable «start_pos» = (0, 0)',
      'variable «pos» = (0, 0)',
      'Laufe vorwärts',
      '«pos» = aktuelle Position',
      'SOLANGE «pos» != «start_pos» WIEDERHOLE',
      '    WENN vor Wand DANN',
      '        Drehe rechts',
      '    SONST',
      '        Laufe vorwärts',
      '    «pos» = aktuelle Position',
      'Drehe rechts',
      'Ende'
    ];

    const t = createTracer();
    t.add('start', 0, 'Der Roboter startet unten links auf ' + posText(0, 0) + ' und schaut nach Norden.');
    t.vars.start_pos = [0, 0];
    t.add('v1', 1, 'Die Variable start_pos merkt sich die Startposition ' + posText(0, 0) + '.');
    t.vars.pos = [0, 0];
    t.add('v2', 2, 'Die Variable pos merkt sich die aktuelle Position ' + posText(0, 0) + '.');
    t.forward();
    t.add('fwd0', 3, 'Ein Schritt vor die Schleife: Der Roboter läuft auf ' + posText(t.robot.x, t.robot.y) + '.');
    t.vars.pos = [t.robot.x, t.robot.y];
    t.add('upd0', 4, 'pos wird aktualisiert und enthält jetzt ' + posText(t.robot.x, t.robot.y) + '.');

    for (let guard = 0; guard < 300; guard++) {
      const same = t.vars.pos[0] === t.vars.start_pos[0] && t.vars.pos[1] === t.vars.start_pos[1];
      t.add('cond', 5, same
        ? 'pos ist gleich start_pos - die Bedingung ist falsch und die Schleife endet.'
        : 'pos ' + posText(t.vars.pos[0], t.vars.pos[1]) + ' ist ungleich start_pos ' + posText(t.vars.start_pos[0], t.vars.start_pos[1]) + ' - die Schleife läuft weiter.', {
        edge: same ? 'cond-nein' : 'cond-ja',
        testStart: true
      });
      if (same) {
        t.turn();
        t.add('finalturn', 11, 'Zum Schluss noch einmal nach rechts drehen: Der Roboter steht wieder genau in der Ausgangsstellung (Blick nach ' + DIR[t.robot.dir].name + ').', { edge: 'cond-nein' });
        t.add('end', 12, 'Beide Variablen sind gleich. Der Roboter steht wieder am Start und schaut nach Norden.');
        break;
      }

      const ahead = t.ahead();
      const wall = !t.free();
      t.add('wall', 6, wall
        ? 'Vor dem Roboter ist eine Wand - die Bedingung ist wahr.'
        : 'Vor dem Roboter ist das Feld ' + posText(ahead[0], ahead[1]) + ' frei - die Bedingung ist falsch.', {
        edge: wall ? 'wall-ja' : 'wall-nein',
        look: { x: ahead[0], y: ahead[1], wall: wall }
      });

      if (wall) {
        t.turn();
        t.add('turn', 7, 'DANN-Zweig: Drehe rechts. Der Roboter schaut jetzt nach ' + DIR[t.robot.dir].name + '.', { edge: 'wall-ja' });
      } else {
        t.forward();
        t.add('fwd', 9, 'SONST-Zweig: Laufe vorwärts auf ' + posText(t.robot.x, t.robot.y) + '.', { edge: 'wall-nein' });
      }

      t.vars.pos = [t.robot.x, t.robot.y];
      t.add('upd', 10, 'pos wird aktualisiert und enthält jetzt ' + posText(t.robot.x, t.robot.y) + '.');
    }

    return {
      key: 'variable',
      title: 'Variable',
      kicker: 'Grundstruktur 4 · Datenspeicher',
      speech: 'In pos steht immer, wo ich gerade stehe.',
      info: {
        title: 'Variable (Datenzwischenspeicher)',
        text: 'Eine Variable speichert einen Wert. Dieser Wert kann im Programm genutzt und verändert werden. Variablennamen sind hier rot geschrieben.',
        code: 'variableGanzzahl = 0\nvariableBuchstabe = a\nvariableGleitkomma = 2.7'
      },
      flow: { width: 490, height: 760, nodes, edges },
      code,
      steps: t.steps
    };
  }

  const BUILDERS = {
    befehl: buildBefehl,
    verzweigung: buildVerzweigung,
    schleife: buildSchleife,
    variable: buildVariable
  };

  /* ------------------------------------------------------------------ */
  /* Rendern                                                              */
  /* ------------------------------------------------------------------ */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach((k) => node.setAttribute(k, attrs[k]));
    return node;
  }

  function splitVars(text) {
    return text.split(/(«[^»]+»)/).filter((part) => part !== '');
  }

  function svgText(label, x, y) {
    const lines = label.split('\n');
    const text = svg('text', {
      x: x,
      y: y - (lines.length - 1) * 8,
      class: 'flow-label',
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    });
    lines.forEach((line, i) => {
      const row = svg('tspan', { x: x, dy: i === 0 ? 0 : 16 });
      splitVars(line).forEach((part) => {
        const isVar = part.charAt(0) === '«';
        const span = svg('tspan', isVar ? { class: 'flow-var' } : {});
        span.textContent = isVar ? part.slice(1, -1) : part;
        row.appendChild(span);
      });
      text.appendChild(row);
    });
    return text;
  }

  function anchorPoint(nodeMap, ref) {
    if (Array.isArray(ref)) return ref.slice();
    const parts = ref.split(':');
    const n = nodeMap[parts[0]];
    const side = parts[1];
    if (side === 'top') return [n.x, n.y - n.h / 2];
    if (side === 'bottom') return [n.x, n.y + n.h / 2];
    if (side === 'left') return [n.x - n.w / 2, n.y];
    return [n.x + n.w / 2, n.y];
  }

  function renderFlow(flow) {
    const root = svg('svg', {
      class: 'gs-flow-svg',
      viewBox: '0 0 ' + flow.width + ' ' + flow.height,
      width: flow.width,
      height: flow.height,
      role: 'img',
      'aria-label': 'Flussdiagramm des Programms'
    });

    const defs = svg('defs');
    [['flow-arrow', '#8497b0'], ['flow-arrow-active', '#fbbf24']].forEach((entry) => {
      const marker = svg('marker', {
        id: entry[0],
        viewBox: '0 0 10 10',
        refX: '10',
        refY: '5',
        markerWidth: '9',
        markerHeight: '9',
        markerUnits: 'userSpaceOnUse',
        orient: 'auto'
      });
      marker.appendChild(svg('path', { d: 'M0,0 L10,5 L0,10 Z', fill: entry[1] }));
      defs.appendChild(marker);
    });
    root.appendChild(defs);

    root.style.maxWidth = flow.width + 'px';

    const nodeMap = {};
    flow.nodes.forEach((n) => { nodeMap[n.id] = n; });

    flow.edges.forEach((edge) => {
      const points = [anchorPoint(nodeMap, edge.from)]
        .concat(edge.via || [])
        .concat([anchorPoint(nodeMap, edge.to)]);
      const path = svg('path', {
        class: 'flow-edge',
        d: 'M' + points.map((p) => p[0] + ' ' + p[1]).join(' L'),
        'marker-end': 'url(#flow-arrow)'
      });
      path.dataset.edge = edge.id;
      root.appendChild(path);

      if (edge.label) {
        const label = svg('text', {
          class: 'flow-edge-label',
          x: edge.labelAt[0],
          y: edge.labelAt[1],
          'text-anchor': edge.anchor || 'middle'
        });
        label.textContent = edge.label;
        label.dataset.edgeLabel = edge.id;
        root.appendChild(label);
      }
    });

    flow.nodes.forEach((n) => {
      const group = svg('g', { class: 'flow-node flow-node-' + n.kind });
      group.dataset.node = n.id;

      if (n.kind === 'decision') {
        group.appendChild(svg('polygon', {
          class: 'flow-shape',
          points: [
            n.x + ',' + (n.y - n.h / 2),
            (n.x + n.w / 2) + ',' + n.y,
            n.x + ',' + (n.y + n.h / 2),
            (n.x - n.w / 2) + ',' + n.y
          ].join(' ')
        }));
      } else {
        group.appendChild(svg('rect', {
          class: 'flow-shape',
          x: n.x - n.w / 2,
          y: n.y - n.h / 2,
          width: n.w,
          height: n.h,
          rx: n.kind === 'start' || n.kind === 'end' ? n.h / 2 : 9
        }));
      }

      group.appendChild(svgText(n.label, n.x, n.y));
      root.appendChild(group);
    });

    return root;
  }

  const escapeHtml = (text) => text.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));

  const KEYWORDS = /\b(Start|Ende|WENN|DANN|SONST|SOLANGE|WIEDERHOLE|variable)\b/g;

  function renderCodeLine(text) {
    return splitVars(text).map((part) => {
      if (part.charAt(0) === '«') {
        return '<span class="code-var">' + escapeHtml(part.slice(1, -1)) + '</span>';
      }
      return escapeHtml(part).replace(KEYWORDS, '<span class="code-key">$1</span>');
    }).join('');
  }

  const ROBOT_SVG =
    '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    '<path d="M20 1 L28 13 L12 13 Z" fill="#fbbf24"/>' +
    '<rect x="7" y="12" width="26" height="23" rx="7" fill="#22d3ee" stroke="#0b6d82" stroke-width="2"/>' +
    '<circle cx="14.5" cy="21" r="3.1" fill="#05202e"/>' +
    '<circle cx="25.5" cy="21" r="3.1" fill="#05202e"/>' +
    '<rect x="13" y="27.5" width="14" height="3.4" rx="1.7" fill="#05202e" opacity="0.55"/>' +
    '</svg>';

  /* ------------------------------------------------------------------ */
  /* Seite aufbauen                                                       */
  /* ------------------------------------------------------------------ */

  const params = new URLSearchParams(window.location.search);
  const requested = params.get('typ');
  const typ = Object.prototype.hasOwnProperty.call(BUILDERS, requested) ? requested : 'befehl';
  const program = BUILDERS[typ]();

  const el = (id) => document.getElementById(id);
  const flowScroll = el('flowScroll');
  const codeScroll = el('codeScroll');
  const codeBox = el('code');
  const cellsBox = el('cells');
  const robotEl = el('robot');
  const wallBar = el('wallBar');
  const freeCell = el('freeCell');
  const board = el('board');
  const pillsBox = el('pills');
  const noteBox = el('stepNote');
  const prevBtn = el('prevBtn');
  const nextBtn = el('nextBtn');
  const autoBtn = el('autoBtn');
  const resetBtn = el('resetBtn');
  const speedRange = el('speedRange');
  const infoBtn = el('infoBtn');
  const infoOverlay = el('infoOverlay');
  const infoCloseBtn = el('infoCloseBtn');

  document.title = program.title + ' - Algorithmische Grundstrukturen';
  el('structTitle').textContent = program.title;
  el('structKicker').textContent = program.kicker;
  el('byteSpeech').textContent = program.speech;
  el('infoTitle').textContent = program.info.title;
  el('infoText').textContent = program.info.text;
  el('infoCode').textContent = program.info.code;

  const flowSvg = renderFlow(program.flow);
  flowScroll.appendChild(flowSvg);

  /* Einrückung als padding statt als Leerzeichen: lange Zeilen brechen dann
     mit hängendem Einzug um, statt das Panel quer scrollen zu lassen. */
  codeBox.innerHTML = program.code.map((line, i) => {
    const einzug = (line.match(/^ +/) || [''])[0].length;
    return '<div class="gs-code-line" data-line="' + i + '">' +
      '<span class="gs-code-no">' + (i + 1) + '</span>' +
      '<span class="gs-code-text" style="padding-left:' + einzug + 'ch">' +
      renderCodeLine(line.slice(einzug)) + '</span>' +
      '</div>';
  }).join('');

  const cells = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const y = SIZE - 1 - row;
      const cell = document.createElement('div');
      cell.className = 'gs-cell';
      cell.dataset.key = col + ',' + y;
      if (col === 0 && y === 0) {
        cell.classList.add('is-start');
        cell.innerHTML = '<span class="gs-cell-label">Start</span>';
      }
      cellsBox.appendChild(cell);
      cells.push(cell);
    }
  }
  const cellByKey = {};
  cells.forEach((cell) => { cellByKey[cell.dataset.key] = cell; });

  robotEl.innerHTML = ROBOT_SVG;

  const showVars = typ === 'variable';
  pillsBox.innerHTML =
    '<span class="status-pill" id="pillStep"></span>' +
    '<span class="status-pill" id="pillPos"></span>' +
    '<span class="status-pill" id="pillDir"></span>' +
    (showVars
      ? '<span class="status-pill" id="pillVarPos"></span><span class="status-pill" id="pillVarStart"></span>'
      : '');

  const pillStep = el('pillStep');
  const pillPos = el('pillPos');
  const pillDir = el('pillDir');
  const pillVarPos = showVars ? el('pillVarPos') : null;
  const pillVarStart = showVars ? el('pillVarStart') : null;

  const flowNodes = {};
  flowSvg.querySelectorAll('[data-node]').forEach((n) => { flowNodes[n.dataset.node] = n; });
  const codeLines = Array.prototype.slice.call(codeBox.querySelectorAll('.gs-code-line'));

  /* ------------------------------------------------------------------ */
  /* Zustand                                                              */
  /* ------------------------------------------------------------------ */

  let index = 0;
  let autoTimer = null;

  const readState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  };

  const writeState = () => {
    const state = readState();
    state.steps = state.steps && typeof state.steps === 'object' ? state.steps : {};
    state.steps[typ] = index;
    state.speed = Number(speedRange.value);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Speicher nicht verfügbar - die Seite funktioniert trotzdem */
    }
  };

  const applyState = (state) => {
    if (!state || typeof state !== 'object') return;
    if (typeof state.speed === 'number' && state.speed >= 1 && state.speed <= 5) {
      speedRange.value = String(state.speed);
    }
    const saved = state.steps ? state.steps[typ] : null;
    if (typeof saved === 'number' && saved >= 0 && saved < program.steps.length) {
      index = saved;
    }
  };

  /* Nur scrollen, wenn die Markierung wirklich aus dem Kasten läuft - dann aber
     sofort und mittig. Sanftes Scrollen bei jedem Schritt wirkt unruhig und
     kommt im Auto-Lauf nicht hinterher. */
  function centerInScroll(box, target) {
    if (!box || !target) return;
    const boxRect = box.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const passtHoch = rect.top >= boxRect.top && rect.bottom <= boxRect.bottom;
    const passtQuer = rect.left >= boxRect.left && rect.right <= boxRect.right;
    if (passtHoch && passtQuer) return;

    const top = box.scrollTop + (rect.top - boxRect.top) - (box.clientHeight - rect.height) / 2;
    const left = box.scrollLeft + (rect.left - boxRect.left) - (box.clientWidth - rect.width) / 2;
    box.scrollTop = Math.max(0, Math.min(top, box.scrollHeight - box.clientHeight));
    box.scrollLeft = Math.max(0, Math.min(left, box.scrollWidth - box.clientWidth));
  }

  function setNote(text, done) {
    if (noteBox.textContent !== text) {
      noteBox.textContent = text;
    }
    noteBox.classList.toggle('is-done', Boolean(done));
  }

  function render() {
    const step = program.steps[index];
    const last = index === program.steps.length - 1;

    flowSvg.querySelectorAll('.flow-node').forEach((n) => n.classList.remove('is-active'));
    flowSvg.querySelectorAll('.flow-edge').forEach((e) => {
      e.classList.remove('is-active');
      e.setAttribute('marker-end', 'url(#flow-arrow)');
    });
    flowSvg.querySelectorAll('[data-edge-label]').forEach((e) => e.classList.remove('is-active'));

    const activeNode = flowNodes[step.node];
    if (activeNode) activeNode.classList.add('is-active');

    if (step.edge) {
      const edgePath = flowSvg.querySelector('[data-edge="' + step.edge + '"]');
      if (edgePath) {
        edgePath.classList.add('is-active');
        edgePath.setAttribute('marker-end', 'url(#flow-arrow-active)');
      }
      const edgeLabel = flowSvg.querySelector('[data-edge-label="' + step.edge + '"]');
      if (edgeLabel) edgeLabel.classList.add('is-active');
    }

    codeLines.forEach((line, i) => line.classList.toggle('is-active', step.lines.indexOf(i) !== -1));

    const visited = {};
    step.visited.forEach((key) => { visited[key] = true; });
    cells.forEach((cell) => {
      cell.classList.toggle('is-visited', Boolean(visited[cell.dataset.key]));
      cell.classList.remove('is-testing');
    });
    if (step.testStart) {
      const startCell = cellByKey['0,0'];
      if (startCell) startCell.classList.add('is-testing');
    }

    robotEl.style.setProperty('--rx', step.robot.x);
    robotEl.style.setProperty('--ry', step.robot.y);
    robotEl.style.setProperty('--rot', DIR[step.robot.dir].rot + 'deg');

    const look = step.look;
    if (look && look.wall) {
      wallBar.hidden = false;
      wallBar.style.setProperty('--rx', step.robot.x);
      wallBar.style.setProperty('--ry', step.robot.y);
      wallBar.style.setProperty('--rot', DIR[step.robot.dir].rot + 'deg');
    } else {
      wallBar.hidden = true;
    }

    if (look && !look.wall) {
      freeCell.hidden = false;
      freeCell.style.setProperty('--rx', look.x);
      freeCell.style.setProperty('--ry', look.y);
    } else {
      freeCell.hidden = true;
    }

    pillStep.textContent = 'Schritt ' + index + ' / ' + (program.steps.length - 1);
    pillPos.textContent = 'Position ' + posText(step.robot.x, step.robot.y);
    pillDir.textContent = 'Richtung ' + DIR[step.robot.dir].arrow + ' ' + DIR[step.robot.dir].name;

    if (showVars) {
      const vars = step.vars;
      pillVarPos.innerHTML = '<span class="code-var">pos</span> = ' +
        (vars && vars.pos ? posText(vars.pos[0], vars.pos[1]) : 'noch nicht gesetzt');
      pillVarStart.innerHTML = '<span class="code-var">start_pos</span> = ' +
        (vars && vars.start_pos ? posText(vars.start_pos[0], vars.start_pos[1]) : 'noch nicht gesetzt');
    }

    board.setAttribute('aria-label',
      'Roboter auf Feld ' + posText(step.robot.x, step.robot.y) + ', Blickrichtung ' + DIR[step.robot.dir].name);

    setNote(step.note, last);

    prevBtn.disabled = index === 0;
    nextBtn.disabled = last;
    if (last) stopAuto();
    autoBtn.disabled = last;

    if (activeNode) centerInScroll(flowScroll, activeNode);
    const firstLine = codeLines[step.lines[0]];
    if (firstLine) centerInScroll(codeScroll, firstLine);

    writeState();
  }

  function goTo(next) {
    index = Math.max(0, Math.min(next, program.steps.length - 1));
    render();
  }

  function stopAuto() {
    if (autoTimer !== null) {
      window.clearTimeout(autoTimer);
      autoTimer = null;
    }
    autoBtn.textContent = 'Auto ▶';
  }

  function tick() {
    if (index >= program.steps.length - 1) {
      stopAuto();
      return;
    }
    goTo(index + 1);
    if (autoTimer === null) return;
    autoTimer = window.setTimeout(tick, SPEEDS[Number(speedRange.value) - 1]);
  }

  function startAuto() {
    if (index >= program.steps.length - 1) return;
    autoBtn.textContent = 'Pause ⏸';
    autoTimer = window.setTimeout(tick, SPEEDS[Number(speedRange.value) - 1]);
  }

  prevBtn.addEventListener('click', () => { stopAuto(); goTo(index - 1); });
  nextBtn.addEventListener('click', () => { stopAuto(); goTo(index + 1); });
  resetBtn.addEventListener('click', () => { stopAuto(); goTo(0); });
  autoBtn.addEventListener('click', () => {
    if (autoTimer !== null) {
      stopAuto();
    } else {
      startAuto();
    }
  });
  speedRange.addEventListener('input', writeState);

  /* Erklärung im Modal */
  function openInfo() {
    infoOverlay.classList.add('is-visible');
    infoCloseBtn.focus();
  }

  function closeInfo() {
    infoOverlay.classList.remove('is-visible');
    infoBtn.focus();
  }

  infoBtn.addEventListener('click', openInfo);
  infoCloseBtn.addEventListener('click', closeInfo);
  infoOverlay.addEventListener('click', (event) => {
    if (event.target === infoOverlay) closeInfo();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && infoOverlay.classList.contains('is-visible')) {
      closeInfo();
    }
  });

  window.TC6PageState = {
    collectProgress: () => readState(),
    restoreProgress: (state) => {
      applyState(state);
      render();
    }
  };

  applyState(readState());
  const shared = window.TC6Progress && window.TC6Progress.readStoredProgress
    ? window.TC6Progress.readStoredProgress()
    : null;
  if (shared && shared.pages && shared.pages.grundstruktur && shared.pages.grundstruktur.pageState) {
    applyState(shared.pages.grundstruktur.pageState);
  }

  render();
})();
