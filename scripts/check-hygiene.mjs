// Igienă S14: Zero Raw Locators + fixture-uri – verificare statică
// Folosire: node scripts/check-hygiene.mjs [fișiere...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SPEC_DIRS = [
  'tests/task-tracker',
  'tests/s14',
  'tests/todomvc',
  'tests/saucedemo',
];
const FIXTURE_DIRS = ['tests/fixtures'];
const PAGE_DIRS = ['tests/pages'];
const EXCLUSE = ['tests/s14/01-'];

const REGULI_TEST = [
  ['page.getBy', 'locator direct pe pagină'],
  ['page.goto', 'navigare directă, cere fixture-ul'],
  ['.locator(', 'locator CSS/XPath în test'],
  ['.nth(', 'index fragil'],
  ['waitForTimeout', 'pauză fixă'],
  ['force: true', 'click forțat'],
  ['expect(await', 'verificare „fotografie”'],
  ["from '@playwright/test'", 'importă test și expect din fixture-uri'],
  ['new TaskTrackerPage', 'setup în test, cere fixture-ul tracker'],
  ['new TaskTrackerApp', 'setup în test, cere fixture-ul app'],
  ['helpers/verifica-task', 'helperul S13 a devenit fixture-ul verifica'],
  ['readFileSync', 'datele se importă ca JSON'],
];
const REGULI_FIXTURE = [
  ['waitForTimeout', 'pauză fixă în fixture'],
  ['force: true', 'click forțat în fixture'],
  ['.locator(', 'locator în fixture, mută-l în clasă'],
  ['.nth(', 'index fragil în fixture'],
  ['page.getBy', 'locator în fixture, mută-l în clasă'],
  ['test(', 'test definit în fișierul de fixture-uri'],
  ['test.describe', 'grup de teste în fișierul de fixture-uri'],
];
const REGULI_CLASA = [
  ['expect(', 'asertare în clasa de pagină'],
  ['test(', 'test definit în clasa de pagină'],
];

const normalizeaza = (cale) => cale.replaceAll('\\', '/');

function listeaza(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((intrare) => {
    const cale = join(dir, intrare.name);
    return intrare.isDirectory() ? listeaza(cale) : [cale];
  });
}

function implicite() {
  const teste = SPEC_DIRS.flatMap(listeaza)
    .filter((f) => f.endsWith('.spec.ts'));
  const fixtures = FIXTURE_DIRS.flatMap(listeaza)
    .filter((f) => f.endsWith('.ts'));
  const clase = PAGE_DIRS.flatMap(listeaza)
    .filter((f) => f.endsWith('.ts'));
  return [...teste, ...fixtures, ...clase]
    .map(normalizeaza)
    .filter((f) => !EXCLUSE.some((e) => f.startsWith(e)));
}

const argumente = process.argv.slice(2).map(normalizeaza);
const fisiere = argumente.length > 0 ? argumente : implicite();
const esteFixture = (f) =>
  f.includes('/fixtures/') || f.endsWith('fixtures.ts');
const esteTest = (f) => f.endsWith('.spec.ts') && !f.includes('/pages/');

function reguliPentru(fisier) {
  if (esteFixture(fisier)) return REGULI_FIXTURE;
  if (esteTest(fisier)) return REGULI_TEST;
  return REGULI_CLASA;
}

let probleme = 0;
for (const fisier of fisiere) {
  const reguli = reguliPentru(fisier);
  const linii = readFileSync(fisier, 'utf8').split(/\r?\n/);
  linii.forEach((linie, i) => {
    for (const [model, motiv] of reguli) {
      if (linie.includes(model)) {
        probleme++;
        console.log(`✗ ${fisier}:${i + 1}`);
        console.log(`  ${model} – ${motiv}`);
      }
    }
  });
}

if (probleme > 0) {
  const text = probleme === 1 ? 'problemă găsită' : 'probleme găsite';
  console.log(`\n${probleme} ${text}.`);
  process.exit(1);
}
console.log(`✓ Igienă OK: ${fisiere.length} fișiere verificate.`);
