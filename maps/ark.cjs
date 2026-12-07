// Die Arche (plan.md 2, „An Bord zwischen den Lichtungen“): Unterdeck und Deck als begehbare Abschnitte, gebaut wie die
// Zuflucht (maps/refuge.cjs) aus den Zeichnungen des Stil-Tests stil-tests/arche-innen.cjs.
const { build } = require('./refuge.cjs');
const AI = require('../stil-tests/arche-innen.cjs');

module.exports = { build: () => build(AI.sections()) };
