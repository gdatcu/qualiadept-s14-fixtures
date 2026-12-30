import { test as base, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Doar pentru demonstrație: fixture-uri definite în fișier.
// În Capitolul 2 le mutăm în tests/fixtures/tracker.ts.
type FixtureDemo = {
  etapa: string;
  tracker: TaskTrackerPage;
  necerut: string;
};

const test = base.extend<FixtureDemo>({
  etapa: async ({}, use, testInfo) => {
    console.log(`[etapa] pregătire pentru „${testInfo.title}”`);
    await use('S14');
    console.log('[etapa] curățare');
  },

  tracker: async ({ page, etapa }, use, testInfo) => {
    console.log(`[tracker] pregătire (etapa ${etapa})`);
    const tracker = new TaskTrackerPage(page);
    await tracker.goto();
    console.log('[tracker] await use – începe testul');
    await use(tracker);
    console.log(`[tracker] curățare – status ${testInfo.status}`);
  },

  necerut: async ({}, use) => {
    console.log('[necerut] acest mesaj nu apare în nicio rulare');
    await use('nefolosit');
  },
});

test.describe('Fixture-uri incluse în Playwright', () => {
  test('page aparține contextului primit', async ({ context, page }) => {
    expect(page.context()).toBe(context);
    expect(context.pages()).toHaveLength(1);
    expect(context.pages()).toContain(page);
  });

  test('request citește pagina principală', async ({ request }) => {
    const raspuns = await request.get('/');
    expect(raspuns.status()).toBe(200);
  });

  test('browserName și baseURL vin din config', async ({
    browserName,
    baseURL,
  }) => {
    console.log(`[demo] ${browserName} → ${baseURL}`);
    expect(['chromium', 'firefox', 'webkit']).toContain(browserName);
    expect(baseURL).toMatch(/^https?:\/\//);
  });
});

test('browser e comun, contextul e al testului', async ({
  browser,
  context,
}) => {
  expect(context.browser()).toBe(browser);
  expect(browser.contexts()).toContain(context);
});

const NUME_IZOLARE = 'Ciclu: task adăugat doar în testul 1';

test.describe('Ciclul de viață și izolarea', () => {
  test('testul 1 adaugă un task', async ({ tracker }) => {
    console.log('[test] corpul testului 1');
    await tracker.addTask(NUME_IZOLARE);

    await expect(tracker.taskRow(NUME_IZOLARE)).toBeVisible();
    await expect(tracker.rows).toHaveCount(6);
  });

  test('testul 2 primește o pagină nouă', async ({ tracker }) => {
    console.log('[test] corpul testului 2');

    await expect(tracker.taskRow(NUME_IZOLARE)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});

test('cere doar etapa, fără pagină', async ({ etapa }) => {
  console.log('[test] corpul testului fără pagină');
  expect(etapa).toBe('S14');
});

test('curățarea rulează și când testul pică', async ({ tracker }) => {
  test.fail();
  console.log('[test] verific intenționat un număr greșit');
  await expect(tracker.rows).toHaveCount(4);
});

test('fixture: adaugă un task cu prioritate ridicată', async ({
  tracker,
}) => {
  const nume = 'Ciclu: task urgent din fixture';
  await tracker.addTask(nume, 'high');

  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.saveButton).toBeDisabled();
});

test('finalizează unul din două task-uri noi', async ({ tracker }) => {
  const primul = 'Ciclu: primul task nou';
  const alDoilea = 'Ciclu: al doilea task nou';

  // Pașii aceștia sunt scenariul, deci stau în test
  await tracker.addTask(primul, 'low');
  // Salvează se reactivează abia după răspunsul serverului
  await expect(tracker.taskRow(primul)).toBeVisible();
  await tracker.addTask(alDoilea, 'high');
  await tracker.completeTask(primul);

  await expect(tracker.rows).toHaveCount(7);
  await expect(tracker.taskTitle(primul)).toContainClass('completed');
  await expect(tracker.taskTitle(alDoilea)).not.toContainClass(
    'completed',
  );
});

test.describe('Izolare după finalizare', () => {
  test('izolare: finalizez delectus aut autem', async ({ tracker }) => {
    await tracker.completeTask('delectus aut autem');

    await expect(tracker.taskTitle('delectus aut autem')).toContainClass(
      'completed',
    );
  });

  test('izolare: delectus aut autem e nebifat', async ({ tracker }) => {
    const titlu = tracker.taskTitle('delectus aut autem');

    await expect(titlu).not.toContainClass('completed');
  });
});

test('request: pagina principală e HTML', async ({ request }) => {
  const raspuns = await request.get('/');
  const antete = raspuns.headers();

  expect(raspuns.status()).toBe(200);
  expect(antete['content-type']).toContain('text/html');
});

const testOrdine = test.extend<{ baza: string; strat: string }>({
  baza: async ({}, use) => {
    console.log('[baza] pregătire');
    await use('bază');
    console.log('[baza] curățare');
  },

  strat: async ({ baza }, use) => {
    console.log(`[strat] pregătire peste ${baza}`);
    await use('strat');
    console.log('[strat] curățare');
  },
});

testOrdine('ordinea: baza înainte de strat', async ({ strat }) => {
  console.log(`[test] folosesc ${strat}`);
  expect(strat).toBe('strat');
});
