import { test, expect } from '../fixtures/avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { EtichetaPrioritate } from '../fixtures/tracker';

// Folosit din 3.4: eticheta afișată pentru opțiunea defaultPriority
const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test.describe('3.1 runId pe worker, numeUnic pe test', () => {
  test('runId are forma w<index>-<timp>', async ({ runId }) => {
    expect(runId).toMatch(/^w\d+-[0-9a-z]+$/);
    console.log(`runId: ${runId}`);
  });

  test('numeUnic adaugă runId și un contor', async ({
    runId,
    numeUnic,
  }) => {
    expect(numeUnic('Export')).toBe(`Export ${runId}-1`);
    expect(numeUnic('Export')).toBe(`Export ${runId}-2`);
    expect(numeUnic('Import')).toBe(`Import ${runId}-3`);
    console.log(`runId: ${runId}`);
  });

  test('două task-uri cu nume unice în același test', async ({
    tracker,
    numeUnic,
    verifica,
  }) => {
    const primul = numeUnic('Export');
    const alDoilea = numeUnic('Import');

    await tracker.addTask(primul);
    await expect(tracker.taskRow(primul)).toBeVisible();
    await tracker.addTask(alDoilea, 'high');
    await expect(tracker.taskRow(alDoilea)).toBeVisible();

    await verifica(primul, { prioritate: 'Medie' });
    await verifica(alDoilea, { prioritate: 'Ridicată' });
    await expect(tracker.rows).toHaveCount(7);
  });
});

test('ștergerea unui task cu nume unic', async ({
  tracker,
  numeUnic,
}) => {
  const primul = numeUnic('Raport');
  const alDoilea = numeUnic('Raport');

  await tracker.addTask(primul);
  await expect(tracker.taskRow(primul)).toBeVisible();
  await tracker.addTask(alDoilea);
  await expect(tracker.taskRow(alDoilea)).toBeVisible();

  await tracker.deleteTask(primul);
  await expect(tracker.taskRow(primul)).toHaveCount(0);
  await expect(tracker.taskRow(alDoilea)).toHaveCount(1);
  await expect(tracker.rows).toHaveCount(6);
});

test.describe('3.2 eroriConsola, fixture automat', () => {
  test('Task Tracker se încarcă fără erori în consolă', async ({
    tracker,
    eroriConsola,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    expect(eroriConsola, 'Erori în consolă').toEqual([]);
  });

  test('fixture-ul prinde un console.error', async ({
    page,
    eroriConsola,
  }) => {
    const mesaj = page.waitForEvent('console');
    await page.evaluate(() => console.error('Eroare demo S14'));
    await mesaj;

    expect(eroriConsola).toContain('Eroare demo S14');
  });
});

test('fixture-ul prinde o excepție necaptată', async ({
  page,
  eroriConsola,
}) => {
  const eroare = page.waitForEvent('pageerror');
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('Excepție demo S14');
    }, 0);
  });
  await eroare;

  expect(eroriConsola).toContain('Excepție demo S14');
});

test.describe('3.4 box, title și timeout în raport', () => {
  test('taskNou apare în raport cu titlul lui', async ({
    taskNou,
    defaultPriority,
    verifica,
  }) => {
    await verifica(taskNou, {
      prioritate: ETICHETA[defaultPriority],
      finalizat: false,
    });
  });
});

const testUrgent = test.extend<{ taskUrgent: string }>({
  taskUrgent: [
    async ({ tracker, numeUnic }, use) => {
      const nume = numeUnic('Urgent');
      await tracker.addTask(nume, 'high');
      await tracker.taskRow(nume).waitFor();
      await use(nume);
    },
    { title: 'task urgent pregătit', box: 'self' },
  ],
});

testUrgent('taskUrgent are prioritatea ridicată', async ({
  taskUrgent,
  verifica,
}) => {
  await verifica(taskUrgent, { prioritate: 'Ridicată' });
});

type ContorWorker = { valoare: number };

const testGlobal = test.extend<
  { numeGlobal: (prefix: string) => string },
  { contorWorker: ContorWorker }
>({
  contorWorker: [
    async ({}, use) => {
      await use({ valoare: 0 });
    },
    { scope: 'worker' },
  ],

  numeGlobal: async ({ runId, contorWorker }, use) => {
    await use((prefix) => {
      contorWorker.valoare += 1;
      return `${prefix} ${runId}-${contorWorker.valoare}`;
    });
  },
});

testGlobal('numeGlobal are forma prefix runId-număr', async ({
  numeGlobal,
  runId,
}) => {
  const nume = numeGlobal('Global');
  expect(nume).toContain(`Global ${runId}-`);
  console.log(nume);
});

testGlobal('numeGlobal nu se repetă în același test', async ({
  numeGlobal,
}) => {
  const primul = numeGlobal('Global');
  const alDoilea = numeGlobal('Global');
  expect(alDoilea).not.toBe(primul);
  console.log(primul, alDoilea);
});

test('raportul numără taskNou finalizat', async ({
  app,
  tracker,
  taskNou,
  verifica,
}) => {
  await tracker.completeTask(taskNou);
  await verifica(taskNou, { finalizat: true });

  const raport = await app.openReport();
  await expect(raport.total).toHaveText('Total: 6');
  await expect(raport.done).toHaveText('Finalizate: 1');
  await raport.close();
});
