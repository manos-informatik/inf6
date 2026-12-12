const glossary = [
  {
    term: 'Software',
    definition: 'Alle Programme, die ein Computer ausführen kann.',
    example: 'Betriebssystem, Treiber und Apps sind Software.'
  },
  {
    term: 'Hardware',
    definition: 'Alle physischen Bestandteile eines Computers, die man anfassen kann - z.\u00a0B. Prozessor, Festplatte, Bildschirm oder Drucker.',
    example: 'Beispiele: Tastatur, Maus, Grafikkarte, USB-Stick'
  },
  {
    term: 'Treiber',
    definition: 'Ein kleines Programm, das dem Betriebssystem erklärt, wie es mit einem bestimmten Hardware-Gerät kommunizieren soll.',
    example: 'Beispiele: Druckertreiber, Grafikkartentreiber, Soundtreiber'
  },
  {
    term: 'Betriebssystem',
    definition: 'Die grundlegende Software, die den Computer verwaltet. Es startet Programme, verwaltet Dateien und steuert die Hardware über Treiber.',
    example: 'Beispiele: Windows, macOS, Linux, Android, iOS'
  },
  {
    term: 'Anwendersoftware',
    definition: 'Programme, die du direkt benutzt, um Aufgaben zu erledigen - Texte schreiben, im Internet surfen, Musik hören oder Spiele spielen.',
    example: 'Beispiele: Microsoft Word, Firefox, Spotify, Minecraft'
  },
  {
    term: 'Systemsoftware',
    definition: 'Software, die im Hintergrund arbeitet und den Computer am Laufen hält. Dazu gehören das Betriebssystem und die Treiber.',
    example: 'Beispiele: Windows (Betriebssystem), Grafiktreiber, Antivirusprogramm'
  },
  {
    term: 'Schnittstelle',
    definition: 'Ein Verbindungspunkt, an dem zwei Systeme miteinander kommunizieren. Es gibt Hardware-Schnittstellen (z.\u00a0B. USB-Anschluss) und Software-Schnittstellen.',
    example: 'Beispiele: USB-Anschluss, HDMI-Port, Bluetooth'
  },
  {
    term: 'Kernel',
    definition: 'Der innerste Kern des Betriebssystems. Er steuert die Hardware direkt und verteilt Rechenzeit und Speicher an Programme.',
    example: 'Der Linux-Kernel ist der Kern von Linux, Android und Chrome OS.'
  },
  {
    term: 'Prozessor (CPU)',
    definition: 'Der Prozessor führt die Befehle des Programms aus. Dazu gehören das Rechenwerk und das Steuerwerk.',
    example: 'Beispiele: Intel Core i7, AMD Ryzen 5, Apple M2'
  },
  {
    term: 'Arbeitsspeicher (RAM)',
    definition: 'Der Random Access Memory (RAM) ist der schnelle Zwischenspeicher des Computers. Er speichert die Daten und Programme, die gerade benutzt werden. Beim Ausschalten gehen alle Inhalte verloren (flüchtig).',
    example: 'Typische Größen: 8 GB oder 16 GB RAM in modernen Computern.'
  }
];

const scenarios = [
  {
    id: 'print', label: 'Dokument drucken',
    steps: [
      { text: 'Du klickst in <strong>Word</strong> auf „Drucken“.', detail: 'Word erstellt einen Druckauftrag und gibt ihn an das Betriebssystem weiter.' },
      { text: '<strong>Windows</strong> nimmt den Druckauftrag entgegen.', detail: 'Das Betriebssystem prüft, welcher Drucker angeschlossen ist, und leitet den Auftrag an den passenden Treiber.' },
      { text: 'Der <strong>Druckertreiber</strong> übersetzt den Auftrag.', detail: 'Der Treiber bereitet den Auftrag so auf, dass dein Drucker ihn versteht.' },
      { text: 'Der <strong>Drucker</strong> druckt das Dokument.', detail: 'Der Drucker zieht Papier ein und bringt den Text aufs Blatt.' }
    ]
  },
  {
    id: 'music', label: 'Musik abspielen',
    steps: [
      { text: 'Du drückst „Play“ in <strong>Spotify</strong>.', detail: 'Spotify dekodiert die Musikdatei und gibt die Audiodaten an das Betriebssystem weiter.' },
      { text: '<strong>Windows</strong> empfängt die Audiodaten.', detail: 'Das Betriebssystem verwaltet den Audio-Ausgang und leitet die Daten an den Soundtreiber.' },
      { text: 'Der <strong>Soundtreiber</strong> übersetzt die Daten.', detail: 'Der Treiber wandelt die digitalen Audiodaten in ein Format um, das die Soundkarte verarbeiten kann.' },
      { text: 'Die <strong>Lautsprecher</strong> spielen den Ton ab.', detail: 'Die Soundkarte erzeugt elektrische Signale, die von den Lautsprechern in Schallwellen umgewandelt werden.' }
    ]
  },
  {
    id: 'web', label: 'Website öffnen',
    steps: [
      { text: 'Du tippst eine Adresse in <strong>Firefox</strong> ein.', detail: 'Der Browser bereitet eine Anfrage vor und bittet das Betriebssystem, eine Netzwerkverbindung herzustellen.' },
      { text: '<strong>Windows</strong> stellt die Netzwerkverbindung her.', detail: 'Das Betriebssystem verwaltet die Netzwerkprotokolle (TCP/IP) und leitet die Anfrage an den Netzwerktreiber.' },
      { text: 'Der <strong>Netzwerktreiber</strong> sendet die Daten.', detail: 'Der Treiber steuert die WLAN- oder LAN-Karte, damit die Datenpakete korrekt gesendet und empfangen werden.' },
      { text: 'Die <strong>Netzwerkkarte</strong> überträgt die Daten.', detail: 'Die Hardware sendet Funksignale (WLAN) oder elektrische Signale (LAN-Kabel) zum Router und empfängt die Antwort.' }
    ]
  },
  {
    id: 'photo', label: 'Foto speichern',
    steps: [
      { text: 'Du klickst „Speichern“ in einer <strong>Foto-App</strong>.', detail: 'Die App teilt dem Betriebssystem mit, dass eine Datei auf die Festplatte geschrieben werden soll.' },
      { text: '<strong>Windows</strong> verwaltet das Dateisystem.', detail: 'Das Betriebssystem sucht freien Speicherplatz, erstellt einen Dateieintrag und leitet die Schreiboperation weiter.' },
      { text: 'Der <strong>Festplattentreiber</strong> steuert den Speicher.', detail: 'Der Treiber übersetzt den Schreibbefehl in die konkrete Ansteuerung der SSD oder Festplatte.' },
      { text: 'Die <strong>SSD/Festplatte</strong> speichert die Daten.', detail: 'Die Hardware schreibt die Nullen und Einsen physisch auf den Speicherchip oder die Magnetplatte.' }
    ]
  }
];

const ports = [
  { id: 'usb-a-2', label: 'USB-A 2.0' },
  { id: 'usb-a-3', label: 'USB-A 3.0' },
  { id: 'usb-c', label: 'USB-C' },
  { id: 'displayport', label: 'DisplayPort' },
  { id: 'hdmi', label: 'HDMI' },
  { id: 'dvi', label: 'DVI' },
  { id: 'vga', label: 'VGA' },
  { id: 'rj45', label: 'RJ45 (Netzwerk)' },
  { id: 'audio', label: 'Audio (3,5 mm)' },
  { id: 'ps2', label: 'PS/2' }
];

const missions = [
  {
    title: 'Begriffe verbinden',
    text: 'Wähle zu jedem Satzanfang das passende Ende.',
    format: 'matching',
    data: {
      pairs: [
        { left: 'Windows ist', right: 'ein Betriebssystem.' },
        { left: 'Spotify ist', right: 'eine Anwendersoftware.' },
        { left: 'Ein Druckertreiber ist', right: 'ein Übersetzer zwischen Betriebssystem und Drucker.' },
        { left: 'Eine Maus gehört zur', right: 'Hardware.' },
        { left: 'Ohne Betriebssystem lässt sich auf deinem Schul-PC', right: 'keine Anwendersoftware starten.' },
        { left: 'USB und HDMI sind', right: 'Schnittstellen am Computer.' }
      ]
    },
  },
  {
    title: 'Entdecke die Schichten',
    text: 'Öffne in Aufgabe 1 alle vier Schichten. Kehre danach zum Prüfen zurück.',
    format: 'exploration',
  },
  {
    title: 'Was gehört wohin?',
    text: 'Wähle zu jedem Beispiel die richtige Schicht.',
    format: 'assignment',
    data: {
      items: [
        { label: 'Windows', target: 'os' },
        { label: 'Druckertreiber', target: 'driver' },
        { label: 'Microsoft Word', target: 'app' },
        { label: 'Grafikkarte', target: 'hardware' },
        { label: 'Firefox', target: 'app' },
        { label: 'Grafiktreiber', target: 'driver' },
        { label: 'Linux', target: 'os' },
        { label: 'Spotify', target: 'app' },
        { label: 'Festplatte', target: 'hardware' },
        { label: 'Soundtreiber', target: 'driver' }
      ],
    },
  },
  {
    title: 'Richtig oder falsch?',
    text: 'Stimmt die Aussage? Beantworte mindestens 6 von 8 richtig.',
    format: 'truefalse',
    data: [
      { statement: 'Ein Treiber ist ein Programm, das die Kommunikation zwischen Hardware und Betriebssystem ermöglicht.', answer: true, explanation: 'Der Treiber übersetzt zwischen Hardware-Gerät und Betriebssystem.' },
      { statement: 'Microsoft Word ist ein Betriebssystem.', answer: false, explanation: 'Word ist eine Anwendersoftware. Betriebssysteme sind z.\u00a0B. Windows oder Linux.' },
      { statement: 'Auf dem Schul-PC startet zuerst das Betriebssystem und danach der Browser.', answer: true, explanation: 'Das Betriebssystem muss zuerst laufen, damit Programme gestartet werden können.' },
      { statement: 'Der PC kann jeden Drucker ohne passenden Treiber ansteuern.', answer: false, explanation: 'Ohne den passenden Treiber kann das Betriebssystem nicht mit dem Drucker kommunizieren.' },
      { statement: 'Android ist ein Betriebssystem für Smartphones.', answer: true, explanation: 'Auf einem Android-Handy verwaltet Android unter anderem die Apps und Dateien.' },
      { statement: 'Ein Treiber ist eine Anwendersoftware, die man im App-Store kauft.', answer: false, explanation: 'Treiber sind Systemsoftware und werden meist vom Hersteller der Hardware mitgeliefert oder automatisch installiert.' },
      { statement: 'Eine Grafikkarte gehört zur Hardware.', answer: true, explanation: 'Die Grafikkarte ist ein physisches Bauteil des Computers und damit Hardware.' },
      { statement: 'Treiber werden nur für Drucker benötigt.', answer: false, explanation: 'Auch Grafikkarten, Soundkarten, Netzwerkkarten und viele andere Geräte benötigen passende Treiber.' }
    ],
    threshold: 6,
  },
  {
    title: 'Beispiele zuordnen',
    text: 'Wähle für jedes Beispiel die passende Beschreibung.',
    format: 'matching',
    data: {
      pairs: [
        { left: 'Android', right: 'ist ein Betriebssystem.' },
        { left: 'Grafikkartentreiber', right: 'ist ein Treiber.' },
        { left: 'Minecraft', right: 'ist eine Anwendersoftware.' },
        { left: 'Tastatur', right: 'ist Hardware.' },
        { left: 'HDMI', right: 'ist eine Schnittstelle.' }
      ]
    },
  },
  {
    title: 'Das Schichten-Puzzle',
    text: 'Sortiere die Schichten mit den Pfeilen von der App bis zum Gerät.',
    format: 'sorting',
    data: {
      items: [
        { id: 'driver', label: 'Treiber' },
        { id: 'app', label: 'Anwendersoftware' },
        { id: 'hardware', label: 'Hardware' },
        { id: 'os', label: 'Betriebssystem' }
      ],
      correctOrder: ['app', 'os', 'driver', 'hardware']
    },
  },
  {
    title: 'Experten-Quiz',
    text: 'Wähle je eine Antwort. Für diese Mission brauchst du 5 von 6 Punkten.',
    format: 'singlechoice',
    data: [
      {
        question: 'Welche Aufgabe hat ein Betriebssystem?',
        options: ['Hardware verwalten und Programme starten', 'Texte schreiben und drucken', 'Drucker bauen', 'Videos schneiden'],
        correct: 0,
        explanation: 'Das Betriebssystem verwaltet die Hardware und startet Programme - es ist die Schaltzentrale.'
      },
      {
        question: 'Was ist ein Beispiel für Anwendersoftware?',
        options: ['Windows', 'Grafikkartentreiber', 'Microsoft PowerPoint', 'BIOS'],
        correct: 2,
        explanation: 'PowerPoint ist eine Anwendersoftware. Windows ist ein Betriebssystem, der Grafikkartentreiber ist Systemsoftware.'
      },
      {
        question: 'Was passiert, wenn der Druckertreiber fehlt?',
        options: ['Der Drucker druckt schneller', 'Der Computer kann nicht mit dem Drucker kommunizieren', 'Das Betriebssystem stürzt ab', 'Word funktioniert nicht mehr'],
        correct: 1,
        explanation: 'Ohne Treiber versteht das Betriebssystem die „Sprache" des Druckers nicht - die Kommunikation funktioniert nicht.'
      },
      {
        question: 'Welches davon ist KEIN Betriebssystem?',
        options: ['Windows', 'Excel', 'Linux', 'macOS'],
        correct: 1,
        explanation: 'Excel ist eine Anwendersoftware (Tabellenkalkulation). Windows, Linux und macOS sind Betriebssysteme.'
      },
      {
        question: 'Wer „übersetzt" zwischen Hardware und Betriebssystem?',
        options: ['Die Anwendersoftware', 'Der Treiber', 'Der Benutzer', 'Das Internet'],
        correct: 1,
        explanation: 'Der Treiber ist der Übersetzer zwischen Hardware und Betriebssystem.'
      },
      {
        question: 'Warum braucht eine App wie Word das Betriebssystem?',
        options: ['Weil das Betriebssystem Hardware, Dateien und Programmstarts verwaltet', 'Weil das Betriebssystem den Monitor baut', 'Weil das Betriebssystem die Maus ersetzt', 'Weil das Betriebssystem das Internet speichert'],
        correct: 0,
        explanation: 'Anwendersoftware nutzt die Dienste des Betriebssystems, damit sie auf Hardware, Dateien und andere Systemfunktionen zugreifen kann.'
      }
    ],
    threshold: 5,
  },
  {
    title: 'Alltagsdetektiv',
    text: 'Kreuze alle passenden Antworten an. Löse mindestens 3 von 4 Fragen vollständig.',
    format: 'multiplechoice',
    data: [
      {
        question: 'Welche davon sind Betriebssysteme?',
        options: [
          { text: 'Windows', correct: true },
          { text: 'Android', correct: true },
          { text: 'Word', correct: false },
          { text: 'Linux', correct: true },
          { text: 'Spotify', correct: false }
        ]
      },
      {
        question: 'Welche Aufgaben hat ein Betriebssystem?',
        options: [
          { text: 'Dateien verwalten', correct: true },
          { text: 'Hardware ansprechen', correct: true },
          { text: 'Texte formatieren', correct: false },
          { text: 'Programme starten', correct: true }
        ]
      },
      {
        question: 'Welche davon sind Anwendersoftware?',
        options: [
          { text: 'Spotify', correct: true },
          { text: 'Windows', correct: false },
          { text: 'Firefox', correct: true },
          { text: 'Minecraft', correct: true },
          { text: 'Soundtreiber', correct: false }
        ]
      },
      {
        question: 'Welche Aussagen über Treiber stimmen?',
        options: [
          { text: 'Können schon im Betriebssystem enthalten sein', correct: true },
          { text: 'Sind immer kostenpflichtig', correct: false },
          { text: 'Ermöglichen die Kommunikation mit Hardware', correct: true },
          { text: 'Sind dasselbe wie Apps', correct: false }
        ]
      }
    ],
    threshold: 3,
  },
  {
    title: 'Der Kommunikationsweg',
    text: 'Du druckst ein Dokument. Klicke die Schritte in der richtigen Reihenfolge an.',
    format: 'scenario',
    data: {
      steps: [
        { id: 'app', label: 'Anwendersoftware - Word gibt den Druckbefehl' },
        { id: 'os', label: 'Betriebssystem - Windows leitet den Auftrag weiter' },
        { id: 'driver', label: 'Treiber - Der Druckertreiber übersetzt für den Drucker' },
        { id: 'hardware', label: 'Hardware - Der Drucker druckt das Dokument' }
      ],
      correctOrder: ['app', 'os', 'driver', 'hardware']
    },
  },
  {
    title: 'Meisterprüfung',
    text: 'Wähle für jede Lücke den passenden Begriff.',
    format: 'cloze',
    data: {
      // Segments: plain text strings alternate with gap objects
      segments: [
        'Das ',
        { id: 0, correct: 'Betriebssystem', options: ['Betriebssystem', 'Treiber', 'Anwendersoftware', 'Hardware'] },
        ' verwaltet die Hardware eines Computers und startet Programme. Damit ein Drucker funktioniert, benötigt man einen passenden ',
        { id: 1, correct: 'Treiber', options: ['Treiber', 'Browser', 'Bildschirm', 'Betriebssystem'] },
        '. Programme wie Word oder Spotify nennt man ',
        { id: 2, correct: 'Anwendersoftware', options: ['Anwendersoftware', 'Treiber', 'Hardware', 'Systemsoftware'] },
        '. Ohne ein Betriebssystem könnte man keine ',
        { id: 3, correct: 'Anwendersoftware', options: ['Hardware', 'Anwendersoftware', 'Festplatte', 'Treiber'] },
        ' starten. Ein Treiber ermöglicht die Kommunikation zwischen ',
        { id: 4, correct: 'Hardware', options: ['Hardware', 'Spielen', 'Internet', 'Apps'] },
        ' und Betriebssystem. Die Tastatur, die Maus und der Bildschirm gehören zur ',
        { id: 5, correct: 'Hardware', options: ['Anwendersoftware', 'Hardware', 'Treiber', 'Software'] },
        ' eines Computers.'
      ]
    },
  }
];
