/*
 * Polymer repeat-unit molar mass and degree of polymerisation.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.Polymer = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Standard atomic weights in g/mol, four to five significant figures.
  var ATOMIC = {
    H: 1.008, C: 12.011, N: 14.007, O: 15.999, F: 18.998,
    Na: 22.99, Mg: 24.305, Si: 28.085, S: 32.06, Cl: 35.45,
    K: 39.098, Ca: 40.078, Br: 79.904
  };

  var POLYMERS = [
    { key: 'pe', label: 'بولي إيثين', en: 'Polyethene', formula: 'C2H4', monomer: 'الإيثين C2H4', use: 'أكياس وعبوات' },
    { key: 'pp', label: 'بولي بروبين', en: 'Polypropene', formula: 'C3H6', monomer: 'البروبين C3H6', use: 'حاويات ومواسير' },
    { key: 'ps', label: 'بولي ستيرين', en: 'Polystyrene', formula: 'C8H8', monomer: 'الستيرين C8H8', use: 'فوم وعزل' },
    { key: 'pvc', label: 'بولي فينيل كلوريد', en: 'PVC', formula: 'C2H3Cl', monomer: 'فينيل كلوريد C2H3Cl', use: 'مواسير وكابلات' },
    { key: 'ptfe', label: 'بولي تترافلورو إيثين', en: 'PTFE', formula: 'C2F4', monomer: 'تترافلورو إيثين C2F4', use: 'أواني غير لاصقة' },
    { key: 'nylon66', label: 'نايلون ٦،٦', en: 'Nylon-6,6', formula: 'C12H22N2O2', monomer: 'حمض أديبيك وهكساميثيلين ثنائي الأمين', use: 'ألياف وحبال' },
    { key: 'pet', label: 'بولي إيثيلين تيريفثاليت', en: 'PET', formula: 'C10H8O4', monomer: 'حمض تيريفثاليك وإيثيلين جليكول', use: 'زجاجات ألياف' },
    { key: 'starch', label: 'النشا والسيلولوز', en: 'Starch / cellulose', formula: 'C6H10O5', monomer: 'الجلوكوز C6H12O6', use: 'نشا وورق وقطن' }
  ];

  function fail(message) {
    throw new Error(message);
  }

  function countAtoms(formula, into) {
    var i = 0;
    var s = String(formula).replace(/\s+/g, '');
    if (!s) fail('الصيغة فاضية، اكتب صيغة وحدة التكرار');
    var stack = [into];
    while (i < s.length) {
      var ch = s[i];
      if (ch === '(') {
        var group = {};
        stack.push(group);
        i += 1;
      } else if (ch === ')') {
        if (stack.length === 1) fail('فيه قوس مقفول من غير ما يتفتح في الصيغة');
        var closed = stack.pop();
        i += 1;
        var mult = '';
        while (i < s.length && /[0-9]/.test(s[i])) { mult += s[i]; i += 1; }
        var factor = mult ? Number(mult) : 1;
        Object.keys(closed).forEach(function (el) {
          var target = stack[stack.length - 1];
          target[el] = (target[el] || 0) + closed[el] * factor;
        });
      } else if (/[A-Z]/.test(ch)) {
        var symbol = ch;
        i += 1;
        while (i < s.length && /[a-z]/.test(s[i])) { symbol += s[i]; i += 1; }
        if (!Object.prototype.hasOwnProperty.call(ATOMIC, symbol)) {
          fail('العنصر غير معروف في الصيغة: ' + symbol);
        }
        var digits = '';
        while (i < s.length && /[0-9]/.test(s[i])) { digits += s[i]; i += 1; }
        var n = digits ? Number(digits) : 1;
        if (n <= 0) fail('عدد الذرات لازم يكون أكبر من صفر');
        var current = stack[stack.length - 1];
        current[symbol] = (current[symbol] || 0) + n;
      } else {
        fail('فيه حرف مش مفهوم في الصيغة: ' + ch);
      }
    }
    if (stack.length !== 1) fail('فيه قوس مفتوح من غير ما يتقفل في الصيغة');
    return into;
  }

  // Molar mass of a formula in g/mol. Handles brackets, as in Mg(OH)2.
  function molarMass(formula) {
    var atoms = countAtoms(formula, {});
    var total = 0;
    Object.keys(atoms).forEach(function (el) {
      total += ATOMIC[el] * atoms[el];
    });
    if (total <= 0) fail('الصيغة مالهاش كتلة، راجع العناصر');
    return total;
  }

  function byKey(key) {
    for (var i = 0; i < POLYMERS.length; i += 1) {
      if (POLYMERS[i].key === key) return POLYMERS[i];
    }
    fail('البوليمر غير معروف: ' + key);
  }

  // Molar mass of one repeat unit in g/mol.
  function repeatMass(key) {
    return molarMass(byKey(key).formula);
  }

  // Number of repeat units in a sample: n = M / M_repeat.
  function degreeOfPolymerisation(sampleMass, unitMass) {
    var m = Number(sampleMass);
    var u = Number(unitMass);
    if (!isFinite(m) || m <= 0) fail('الكتلة المولية للعينة لازم تكون أكبر من صفر');
    if (!isFinite(u) || u <= 0) fail('كتلة وحدة التكرار لازم تكون أكبر من صفر');
    return m / u;
  }

  // Molar mass of a sample built from n repeat units.
  function sampleMass(unitMass, degree) {
    var u = Number(unitMass);
    var n = Number(degree);
    if (!isFinite(u) || u <= 0) fail('كتلة وحدة التكرار لازم تكون أكبر من صفر');
    if (!isFinite(n) || n <= 0) fail('درجة البلمرة لازم تكون أكبر من صفر');
    return u * n;
  }

  // Mass of one repeat unit for every polymer in the table, in g/mol.
  function unitTable() {
    return POLYMERS.map(function (p) {
      return { key: p.key, label: p.label, en: p.en, formula: p.formula, unitMass: molarMass(p.formula) };
    });
  }

  // The sample's degree of polymerisation for every polymer at a given molar mass.
  function degreeTable(sampleMassGrams) {
    var m = Number(sampleMassGrams);
    if (!isFinite(m) || m <= 0) fail('الكتلة المولية للعينة لازم تكون أكبر من صفر');
    return POLYMERS.map(function (p) {
      var u = molarMass(p.formula);
      return { key: p.key, label: p.label, formula: p.formula, unitMass: u, degree: m / u };
    });
  }

  return {
    ATOMIC: ATOMIC,
    polymers: POLYMERS,
    molarMass: molarMass,
    byKey: byKey,
    repeatMass: repeatMass,
    degreeOfPolymerisation: degreeOfPolymerisation,
    sampleMass: sampleMass,
    unitTable: unitTable,
    degreeTable: degreeTable
  };
});
