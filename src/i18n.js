/* German and English strings. German is the default. */
(function (global) {
  'use strict';

  var STRINGS = {
    de: {
      'app.title': 'Leos Trainer',
      'app.tagline': 'Mengen zeichnen, Schritt für Schritt',
      'tab.train': 'Üben',
      'tab.free': 'Eigene Formel',
      'tab.sheet': 'Arbeitsblatt',
      'theme.label': 'Helligkeit umschalten',
      'lang.label': 'Sprache',

      'level.label': 'Stufe',
      'level.1': '1 · Grundlagen',
      'level.2': '2 · Komplemente',
      'level.3': '3 · Drei Mengen',
      'level.4': '4 · Kombiniert',
      'level.mix': 'Gemischt',
      'level.sets2': 'zwei Mengen',
      'level.sets3': 'drei Mengen',

      'notation.label': 'Schreibweise',
      'notation.school': 'Schule',
      'notation.keyboard': 'Tastatur',
      'notation.words': 'Wörter',
      'expr.typeable': 'Zum Tippen',
      'copy': 'Kopieren',
      'copy.done': 'Kopiert',
      'free.rendered': 'So sieht das aus',

      'train.prompt': 'Schattiere den Bereich',
      'train.hint': 'Klicke auf ein Feld, um es zu schattieren. Noch einmal klicken macht es wieder leer.',
      'train.check': 'Prüfen',
      'train.steps': 'Schritte zeigen',
      'train.stepsHide': 'Schritte verbergen',
      'train.solution': 'Lösung zeigen',
      'train.next': 'Neue Aufgabe',
      'train.retry': 'Nochmal versuchen',
      'train.correct': 'Richtig!',
      'train.correctFirst': 'Richtig, und beim ersten Versuch.',
      'train.nothing': 'Du hast noch nichts schattiert.',
      'train.tooMany.one': 'Ein Feld zu viel.',
      'train.tooMany.other': '{n} Felder zu viel.',
      'train.missing.one': 'Ein Feld fehlt.',
      'train.missing.other': '{n} Felder fehlen.',
      'train.legendWrong': 'rosa = zu viel',
      'train.legendMissing': 'blau gestreift = fehlt',
      'train.revealed': 'Das ist die Lösung.',
      'streak.label': 'Serie',
      'streak.best': 'Rekord',

      'steps.title': 'Schritt für Schritt',
      'step.or': 'Vereinigung: schattiere alles, was in {a} liegt <b>oder</b> in {b} — oder in beiden.',
      'step.and': 'Schnittmenge: behalte nur, was <b>gleichzeitig</b> in {a} und in {b} liegt.',
      'step.not': 'Komplement: dreh die Schattierung um. Jetzt ist alles markiert, was <b>nicht</b> in {a} liegt — auch der Bereich außerhalb aller Kreise.',
      'step.diff': 'Differenz: nimm {a} und entferne alles, was in {b} liegt.',
      'step.sym': 'Symmetrische Differenz: behalte, was in <b>genau einem</b> von {a} und {b} liegt — nicht in beiden.',
      'step.var': 'Schattiere den ganzen Kreis {a}.',
      'step.univ': 'Schattiere alles — die ganze Grundmenge.',
      'step.empty': 'Schattiere nichts.',
      'step.count': '{k} von {total} Feldern',
      'step.result': 'Ergebnis',

      'region.outside': 'außerhalb aller Kreise',
      'region.only': 'nur {a}',
      'region.not': '{ins}, nicht {outs}',
      'region.and': 'und',
      'region.none': 'kein Feld',

      'free.label': 'Deine Formel',
      'free.placeholder': "(A u B)' n C",
      'free.regions': 'Getroffene Felder',
      'free.equiv': 'Das Gleiche wie',
      'free.practice': 'Als Aufgabe üben',
      'free.help': 'Was darf ich tippen?',
      'free.helpSym': 'Zeichen',
      'free.helpName': 'Bedeutung',
      'free.helpType': 'Tippen',
      'free.empty': 'Diese Formel trifft kein einziges Feld.',
      'free.full': 'Diese Formel trifft jedes Feld.',

      'err.pos': 'Zeichen {n}',
      'err.empty': 'Gib eine Formel ein.',
      'err.unknown': '„{t}“ kenne ich nicht.',
      'err.operand_expected': 'Hier fehlt eine Menge — A, B, C oder eine Klammer.',
      'err.unclosed': 'Diese Klammer wird nicht geschlossen.',
      'err.extra_paren': 'Zu dieser Klammer fehlt die öffnende Klammer.',
      'err.trailing': 'Nach „{t}“ geht es nicht weiter.',

      'sheet.count': 'Aufgaben',
      'sheet.withKey': 'Lösungsblatt anhängen',
      'sheet.print': 'Drucken',
      'sheet.new': 'Neu würfeln',
      'sheet.heading': 'Venn-Diagramme',
      'sheet.name': 'Name',
      'sheet.date': 'Datum',
      'sheet.instructions': 'Schattiere in jedem Diagramm den Bereich, den die Formel beschreibt.',
      'sheet.key': 'Lösungen',
      'sheet.note': 'Der Ausdruck enthält nur dieses Blatt — die Bedienelemente werden nicht mitgedruckt.',
      'sheet.framed': 'Zum Drucken die Seite in einem eigenen Tab öffnen.'
    },

    en: {
      'app.title': "Leo's Trainer",
      'app.tagline': 'Draw sets, one step at a time',
      'tab.train': 'Practise',
      'tab.free': 'Your own formula',
      'tab.sheet': 'Worksheet',
      'theme.label': 'Switch light and dark',
      'lang.label': 'Language',

      'level.label': 'Level',
      'level.1': '1 · Basics',
      'level.2': '2 · Complements',
      'level.3': '3 · Three sets',
      'level.4': '4 · Combined',
      'level.mix': 'Mixed',
      'level.sets2': 'two sets',
      'level.sets3': 'three sets',

      'notation.label': 'Notation',
      'notation.school': 'School',
      'notation.keyboard': 'Keyboard',
      'notation.words': 'Words',
      'expr.typeable': 'To type',
      'copy': 'Copy',
      'copy.done': 'Copied',
      'free.rendered': 'Which looks like this',

      'train.prompt': 'Shade the region',
      'train.hint': 'Click a region to shade it. Click again to clear it.',
      'train.check': 'Check',
      'train.steps': 'Show steps',
      'train.stepsHide': 'Hide steps',
      'train.solution': 'Show answer',
      'train.next': 'New challenge',
      'train.retry': 'Try again',
      'train.correct': 'Correct!',
      'train.correctFirst': 'Correct, and first try.',
      'train.nothing': "You haven't shaded anything yet.",
      'train.tooMany.one': 'One region too many.',
      'train.tooMany.other': '{n} regions too many.',
      'train.missing.one': 'One region missing.',
      'train.missing.other': '{n} regions missing.',
      'train.legendWrong': 'pink = shouldn’t be shaded',
      'train.legendMissing': 'blue stripes = missing',
      'train.revealed': 'That is the answer.',
      'streak.label': 'Streak',
      'streak.best': 'Best',

      'steps.title': 'Step by step',
      'step.or': 'Union: shade everything that is in {a} <b>or</b> in {b} — or in both.',
      'step.and': 'Intersection: keep only what is in {a} <b>and</b> in {b} at the same time.',
      'step.not': 'Complement: flip it. Now everything <b>outside</b> {a} is shaded — including the area outside every circle.',
      'step.diff': 'Difference: take {a} and remove everything that is in {b}.',
      'step.sym': 'Symmetric difference: keep what is in <b>exactly one</b> of {a} and {b} — not both.',
      'step.var': 'Shade the whole of circle {a}.',
      'step.univ': 'Shade everything — the entire universal set.',
      'step.empty': 'Shade nothing.',
      'step.count': '{k} of {total} regions',
      'step.result': 'Result',

      'region.outside': 'outside every circle',
      'region.only': 'only {a}',
      'region.not': '{ins}, not {outs}',
      'region.and': 'and',
      'region.none': 'no region',

      'free.label': 'Your formula',
      'free.placeholder': "(A u B)' n C",
      'free.regions': 'Regions covered',
      'free.equiv': 'Same thing as',
      'free.practice': 'Practise this one',
      'free.help': 'What can I type?',
      'free.helpSym': 'Symbol',
      'free.helpName': 'Meaning',
      'free.helpType': 'Type',
      'free.empty': 'This formula covers no region at all.',
      'free.full': 'This formula covers every region.',

      'err.pos': 'character {n}',
      'err.empty': 'Enter a formula.',
      'err.unknown': "I don't know “{t}”.",
      'err.operand_expected': 'A set is missing here — A, B, C or a bracket.',
      'err.unclosed': 'This bracket is never closed.',
      'err.extra_paren': 'This bracket has no opening bracket.',
      'err.trailing': "Nothing can follow “{t}”.",

      'sheet.count': 'Challenges',
      'sheet.withKey': 'Include answer key',
      'sheet.print': 'Print',
      'sheet.new': 'Reroll',
      'sheet.heading': 'Venn diagrams',
      'sheet.name': 'Name',
      'sheet.date': 'Date',
      'sheet.instructions': 'In each diagram, shade the region described by the formula.',
      'sheet.key': 'Answers',
      'sheet.note': 'Only this sheet prints — the controls are left out.',
      'sheet.framed': 'To print, open this page in its own tab.'
    }
  };

  var HELP = {
    de: [
      ['∪', 'Vereinigung', 'u   (auch |, +, oder, union)'],
      ['∩', 'Schnittmenge', 'n   (auch &, und, and)'],
      ['<span class="ovl">A</span>', 'Komplement', "A'   (auch A^c, nicht A, ¬A)"],
      ['\\', 'Differenz', '\\   (auch -, ohne, minus)'],
      ['Δ', 'Symmetrische Differenz', 'xor   (auch Δ, △)'],
      ['U', 'Grundmenge', 'U allein — zwischen zwei Mengen heißt u „vereinigt“'],
      ['∅', 'Leere Menge', '{}   (auch 0, ∅)'],
      ['( )', 'Klammern', '( )   (auch [ ])']
    ],
    en: [
      ['∪', 'Union', 'u   (also |, +, or, union)'],
      ['∩', 'Intersection', 'n   (also &, and)'],
      ['<span class="ovl">A</span>', 'Complement', "A'   (also A^c, not A, ¬A)"],
      ['\\', 'Difference', '\\   (also -, minus, without)'],
      ['Δ', 'Symmetric difference', 'xor   (also Δ, △)'],
      ['U', 'Universal set', 'U on its own — between two sets u means union'],
      ['∅', 'Empty set', '{}   (also 0, ∅)'],
      ['( )', 'Brackets', '( )   (also [ ])']
    ]
  };

  var current = 'de';

  function t(key, params) {
    var s = STRINGS[current][key];
    if (s === undefined) s = STRINGS.en[key];
    if (s === undefined) return key;
    if (!params) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) {
      return params.hasOwnProperty(k) ? params[k] : m;
    });
  }

  function joinList(items) {
    if (!items.length) return '';
    if (items.length === 1) return items[0];
    return items.slice(0, -1).join(', ') + ' ' + t('region.and') + ' ' + items[items.length - 1];
  }

  /* Plain-language name for a region bitmask, e.g. "A und B, nicht C". */
  function regionName(r, n) {
    var ins = [], outs = [], i;
    for (i = 0; i < n; i++) ((r >> i) & 1 ? ins : outs).push('ABC'.charAt(i));
    if (!ins.length) return t('region.outside');
    if (!outs.length) return joinList(ins);
    if (ins.length === 1) return t('region.only', { a: ins[0] });
    return t('region.not', { ins: joinList(ins), outs: joinList(outs) });
  }

  function regionNames(mask, n) {
    var out = [], count = 1 << n;
    for (var r = 0; r < count; r++) if (mask & (1 << r)) out.push(regionName(r, n));
    return out.length ? out : [t('region.none')];
  }

  global.I18N = {
    t: t,
    joinList: joinList,
    regionName: regionName,
    regionNames: regionNames,
    help: function () { return HELP[current]; },
    get lang() { return current; },
    set: function (lang) { if (STRINGS[lang]) current = lang; },
    has: function (lang) { return !!STRINGS[lang]; }
  };
})(window);
