# QualiAdept QA Automation Bootcamp – Sesiunea 14: Custom Fixtures & Data-Driven

English version: https://github.com/gdatcu/qualiadept-s14-fixtures-en

Repository-ul Sesiunii 14 (Modulul 6 – Arhitectură Premium & Scalabilitate): suita din S13 mutată pe
**fixture-uri** și **date**. Testele nu mai au `beforeEach` copiat în fiecare fișier: cer după nume
`{ tracker }`, `{ app }`, `{ raport }` sau `{ verifica }`, iar datele vin din fișiere JSON tipizate.
Lanțul de fixture-uri: `tracker.ts` → `avansate.ts` (worker, `auto`, opțiuni) → `date.ts` (seturi de date)
→ `index.ts` (punctul unic de import al suitelor).

Aplicația testată: **Task Tracker** la <https://tasktracker.qualiadept.eu> (pagina principală v1.2).
Copia locală identică este în `task-tracker/` (`BASE_URL=http://localhost:3000`).

## Pornire rapidă

```bash
git clone https://github.com/gdatcu/qualiadept-s14-fixtures.git
cd qualiadept-s14-fixtures
npm install
npx playwright install
npm run check:hygiene
npm run typecheck
npm run test:tracker
```

Cerințe: Node.js 22, 24 sau 26, `@playwright/test` 1.66 și TypeScript 7.1 (din `package.json`).
Comenzile de rulare la îndemână: [CHEATSHEET.md](CHEATSHEET.md).

## Ce conține

| Folder / fișier | Conținut |
|---|---|
| `tests/pages/` | Clasele de pagină din S13, neschimbate: `TaskTrackerPage`, `TaskTrackerApp`, `RaportPage`, `GhidRapid`, `todomvc/`, `saucedemo/` |
| `tests/fixtures/` | `tracker.ts` (tracker, app, raport, verifica), `avansate.ts` (runId, numeUnic, taskNou, eroriConsola, defaultPriority), `date.ts` (setDate, date), `index.ts`, `todomvc.ts`, `saucedemo.ts`, `workbook.ts` |
| `tests/data/` | Datele de test: `tasks.json` (smoke), `regresie.json`, `negative.json`, `tasks.csv`, `todos.json`, `utilizatori.json` |
| `tests/s14/` | Exemplele și rezolvările din capitolele 1–5 și 7 ale materialului |
| `tests/task-tracker/` | Suita A – Task Tracker pe fixture-uri și date, pe Chromium, Firefox și WebKit |
| `tests/todomvc/` | Suita B – TodoMVC (aplicație publică de antrenament), fixture `todoPage` |
| `tests/saucedemo/` | Suita C – SauceDemo (magazin demo, `data-test`), utilizatorul logat ca fixture |
| `tests/tema/` | Starter-ul temei (Modulul 14 pe certify.qualiadept.eu) – **fără soluție** |
| `scripts/check-hygiene.mjs` | Igiena S14: testele importă din fixture-uri, fără setup și locatori în teste, fără `expect` în clase |
| `task-tracker/` | Copia locală a aplicației (cu `ghid.html` și `raport.html`) |

## Proiecte și scripturi

| Comandă | Ce face |
|---|---|
| `npm test` | Proiectele implicite: Suita A × 3 browsere, `s14-exemple`, `s14-prioritate-mare`, `s14-regresie`, TodoMVC, SauceDemo |
| `npm run test:tracker` | Doar Suita A (`task-tracker-*`) |
| `npm run test:exemple` | Exemplele din material, cu valorile implicite ale opțiunilor |
| `npm run test:optiuni` | Aceleași exemple cu altă opțiune: `defaultPriority: 'high'` (cap. 3) și `setDate: 'regresie'` (cap. 4 și 7) |
| `npm run test:todomvc` | Doar Suita B |
| `npm run test:saucedemo` | Doar Suita C |
| `npm run test:tema` | Starter-ul temei (proiectul `tema`, exclus din `npm test`) |
| `npm run check:hygiene` | Verificarea de igienă pe `tests/` (fără `tests/s14/01-*`) |
| `npm run typecheck` | Verificarea tipurilor (`tsc --noEmit`, cu `resolveJsonModule`) |
| `npm run report` | Raportul HTML |

## Tema M14

Starter-ul este în `tests/tema/` (`TaskTrackerPage.ts`, `fixtures.ts`, `tasks.json` și
`task-tracker-data.spec.ts`), identic cu Workspace-ul platformei. Pe platformă cele patru fișiere stau
în același folder, deci importurile se fac cu `./`. Regulile se verifică pe tot textul fișierelor,
inclusiv pe comentarii: șterge TODO-urile înainte de Submit.

Site-urile publice (TodoMVC, SauceDemo) se pot schimba fără anunț; testele pe ele nu intră în CI-ul echipei.
