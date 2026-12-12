# Amer Karim · Polymer Molar Mass

Repeat-unit molar mass and degree of polymerisation for the polymers on the Thanawiya Amma chemistry syllabus, in Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Polymer-Molar-Mass/

## What it does

A polymer is a chain of identical repeat units, so one sample can be described either by its molar mass or by how many units it holds. The page does both directions:

1. **From the sample to the chain.** Pick a polymer, enter the molar mass of the sample in g/mol, and it gives the repeat unit's formula, the repeat unit's molar mass in g/mol, and the degree of polymerisation `n = M / M_unit`.
2. **From the chain to the sample.** Enter a degree of polymerisation and it gives the molar mass of that sample.
3. **Comparison.** The same sample molar mass across every polymer in the table, so the lightest repeat unit shows the longest chain.

The repeat-unit mass is not typed in as a constant. It is computed from the unit's formula with the standard atomic weights, brackets included, so `C2H3Cl` and `Mg(OH)2` both work.

## Polymers in the table

Polyethene, polypropene, polystyrene, PVC, PTFE, nylon-6,6, PET, and the starch/cellulose unit `C6H10O5`, each with its repeat unit, its molar mass, and a common use.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file, so what the page shows is what the tests check.

```js
Polymer.molarMass('C2H4')                          // 28.054
Polymer.repeatMass('pvc')                          // 62.496
Polymer.degreeOfPolymerisation(280000, 28.054)     // 9980.75
Polymer.sampleMass(104.152, 1200)                  // 124982.4
Polymer.unitTable()                                // every polymer with its unit mass
Polymer.degreeTable(100000)                        // every polymer at one sample mass
```

Every refusal throws with an Arabic message the page shows as it is, for example a zero sample mass, a zero degree, an unknown element in a formula, or an unclosed bracket.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: the repeat unit masses against their formulas, a bracket formula multiplied out, the degree for a 280000 g/mol polyethene sample, the round trip between degree and sample mass, the unit table against every formula, the ordering of the comparison table, each refusal with its Arabic message, the library in a bare `vm` context with no `module` object, and the page loading that same library without a second copy of the atomic weights.

CI runs the suite on Node 18, 20 and 22 on every push.

## Notes

Atomic weights are the standard values to four or five significant figures. Real polymer samples are mixtures of chain lengths, so a degree of polymerisation worked out this way is an average, which is what the syllabus asks for.

MIT © Amer Karim
