'use strict';

// Gemeinsames Rechenmodell für die geführten Aufgaben und die Programmiersprache.
const Machine = (() => {
  const cells = [...'abcdefgh'];
  const numbers = /^[-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/;
  const number = s => numbers.test(s) && Number.isFinite(Number(s.replace(',', '.')))
    ? Number(s.replace(',', '.')) : null;
  const fmt = n => n == null ? '–' : String(Number(n.toPrecision(12))).replace('.', ',');
  const label = cell => cell.toUpperCase();
  const ops = {
    in: 'Lies eine Zahl ein und lege sie im gewählten Fach ab.',
    ld: 'Lade eine Zahl oder den Inhalt eines Fachs in den Akku.',
    st: 'Speichere eine Kopie des Akkus in einem Fach.',
    add: 'Addiere den Wert zur Zahl im Akku.',
    sub: 'Ziehe den Wert von der Zahl im Akku ab.',
    mul: 'Multipliziere die Zahl im Akku mit dem Wert.',
    div: 'Teile die Zahl im Akku durch den Wert.',
    out: 'Gib eine Zahl, ein Fach oder den Akku aus.',
    end: 'Halte den Rechner an.'
  };
  function parse(text) {
    return text.split(/\r?\n/).map(line => line.split('#')[0].trim()).filter(Boolean).map(raw => {
      const [op, arg = '', ...extra] = raw.toLowerCase().split(/\s+/);
      let error = '';
      if (!Object.hasOwn(ops, op)) error = 'Unbekannter Befehl. Öffne die Hilfe für die Befehlsliste.';
      else if (extra.length || (op === 'end' && arg)) error = 'Schreibe nur einen Befehl pro Zeile. „end“ steht allein.';
      else if (op !== 'end' && !arg) error = 'Hinter „' + op + '“ fehlt eine Angabe.';
      else if (arg && !cells.includes(arg)) {
        if (op === 'in' || op === 'st') error = 'Wähle ein Speicherfach von a bis h.';
        else if (!(op === 'out' && arg === 'akku') && number(arg) === null) error = 'Nutze eine Zahl oder ein Fach von a bis h.';
      }
      return {op, arg, raw, error};
    });
  }

  // Der Zähler zeigt auf den nächsten zu holenden Befehl (Nummerierung ab 1).
  // Bei einem Halt bleibt er auf der letzten Programmzeile stehen.
  function run(code, {initial = {}, inputs = [], phases = Infinity} = {}) {
    const m = {
      memory: Object.assign(Object.fromEntries(cells.map(c => [c,null])), initial),
      pc: code.length ? 1 : null, ir: '', acc: null, alu: 'bereit', output: [], used: 0,
      pos: 0, fetched: false, waiting: '', halted: false, error: '', active: [],
      trace: '', touched: '', phases: 0, savedSum: false, reloadedSum: false
    };
    function signal(active, trace, cell = '') {
      m.active = active;
      m.trace = trace;
      m.touched = cell;
    }
    function stop(message) {
      m.error = message;
      signal(['control'], 'Stopp in Zeile ' + (m.pos + 1) + '. ' + message);
    }
    while (m.pos < code.length && m.phases < phases) {
      const {op,arg,raw,error} = code[m.pos];
      m.ir = raw;
      m.fetched = true;
      m.alu = 'bereit';
      m.pc = op === 'end' ? m.pos + 1 : m.pos + 1 < code.length ? m.pos + 2 : null;
      signal(['memory','control'], 'Befehl ' + (m.pos + 1) + ' geholt. „' + raw + '“ steht jetzt im Befehlsregister.');
      m.phases++;
      if (m.phases >= phases) break;
      if (error) { stop(error); break; }
      const cell = cells.includes(arg);
      const value = cell ? m.memory[arg] : arg === 'akku' ? m.acc : number(arg);
      const before = m.acc;
      if (['add','sub','mul','div','st'].includes(op) && before === null) {
        stop('Der Akku ist leer. Lade zuerst eine Zahl.');
        break;
      }
      if (!['in','st','end'].includes(op) && value === null) {
        stop(cell ? 'Fach ' + label(arg) + ' ist noch leer.' : 'Der Akku ist leer. Lade zuerst eine Zahl.');
        break;
      }
      if (op === 'div' && value === 0) { stop('Du kannst nicht durch 0 teilen.'); break; }
      if (op === 'in') {
        if (m.used >= inputs.length) {
          m.waiting = arg;
          signal(['control','entry'], 'Das Steuerwerk wartet auf eine Eingabe für Fach ' + label(arg) + '.');
          break;
        }
        m.memory[arg] = inputs[m.used++];
        signal(['entry','memory'], 'Eingabe → Fach ' + label(arg) + ' · ' + fmt(m.memory[arg]), arg);
      } else if (op === 'ld') {
        m.acc = value;
        if (arg === 'e' && m.savedSum) m.reloadedSum = true;
        signal([cell ? 'memory' : 'control','alu'], (cell ? 'Fach ' + label(arg) : 'Zahl im Befehl') +
          ' → Akku · ' + fmt(value) + ' wird kopiert.', cell ? arg : '');
      } else if (op === 'st') {
        m.memory[arg] = before;
        if (arg === 'e') m.savedSum = m.used >= 2 && before === inputs[0] + inputs[1];
        signal(['alu','memory'], 'Akku → Fach ' + label(arg) + ' · ' + fmt(before) + ' wird gespeichert.', arg);
      } else if (op === 'out') {
        m.output.push(value);
        signal([cell ? 'memory' : arg === 'akku' ? 'alu' : 'control','display'],
          (cell ? 'Fach ' + label(arg) : arg === 'akku' ? 'Akku' : 'Zahl im Befehl') +
          ' → Ausgabe · ' + fmt(value), cell ? arg : '');
      } else if (op === 'end') {
        m.halted = true;
        m.alu = 'Stopp';
        signal(['control'], 'Das Steuerwerk hat „end“ ausgeführt. Das Programm hält an.');
      } else {
        const result = {add: before + value, sub: before - value, mul: before * value, div: before / value}[op];
        if (!Number.isFinite(result)) { stop('Das Ergebnis ist zu groß.'); break; }
        m.acc = result;
        m.alu = fmt(before) + ' ' + {add: '+', sub: '−', mul: '×', div: '÷'}[op] + ' ' + fmt(value);
        signal([cell ? 'memory' : 'control','alu'], 'Die ALU rechnet ' + m.alu + '. Im Akku steht jetzt ' + fmt(result) + '.', cell ? arg : '');
      }
      m.phases++;
      m.pos++;
      m.fetched = false;
      if (m.halted) break;
    }
    if (m.pos === code.length && code.length && !m.halted) m.pc = null;
    return m;
  }
  return {run, parse, number, fmt, cells, ops};
})();
