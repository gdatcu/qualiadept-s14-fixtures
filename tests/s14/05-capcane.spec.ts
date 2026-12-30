import { test, expect, type TaskData } from '../fixtures/date';
import type { EtichetaPrioritate } from '../fixtures/tracker';
import type { Priority } from '../pages/TaskTrackerPage';
import smoke from '../data/tasks.json';

const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

const PRIORITATI: readonly Priority[] = ['low', 'medium', 'high'];

test('fixture-ul tracker predă pagina gata încărcată', async ({
  tracker,
}) => {
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.saveButton).toBeDisabled();
});

test('raportul din fixture rămâne deschis până la final', async ({
  raport,
}) => {
  await expect(raport.heading).toBeVisible();
  await expect(raport.total).toHaveText('Total: 5');
  await expect(raport.done).toHaveText('Finalizate: 0');
});

test.describe('5.2 titluri unice din date', () => {
  for (const task of smoke as TaskData[]) {
    test(`adaug „${task.name}” cu eticheta ${task.label}`, async ({
      tracker,
      verifica,
    }) => {
      await tracker.addTask(task.name, task.priority);

      await verifica(task.name, { prioritate: ETICHETA[task.priority] });
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

const testCuCopie = test.extend<{ dateCopie: TaskData[] }>({
  dateCopie: async ({ date }, use) => {
    await use(structuredClone(date));
  },
});

testCuCopie('copia datelor se modifică fără să atingă setul', async ({
  date,
  dateCopie,
  numeUnic,
  tracker,
}) => {
  const extra: TaskData = {
    name: numeUnic('Extra'),
    priority: 'low',
    label: 'Scăzută',
  };
  dateCopie.push(extra);

  expect(dateCopie).toHaveLength(date.length + 1);
  expect(date).not.toContainEqual(extra);

  for (const rand of dateCopie) {
    await test.step(`Adaug „${rand.name}”`, async () => {
      await tracker.addTask(rand.name, rand.priority);
      await expect(tracker.taskRow(rand.name)).toHaveCount(1);
    });
  }
  await expect(tracker.rows).toHaveCount(5 + dateCopie.length);
});

testCuCopie('ștergi un rând din copie, setul rămâne întreg', async ({
  date,
  dateCopie,
}) => {
  const scos = dateCopie.splice(0, 1);

  expect(scos).toHaveLength(1);
  expect(dateCopie).toHaveLength(date.length - 1);
  expect(date[0]).toEqual(scos[0]);
});

test.describe('5.3 datele trec și de verificarea la rulare', () => {
  test('fiecare rând are o prioritate din listă', async ({ date }) => {
    for (const rand of date) {
      expect(PRIORITATI, `Prioritatea „${rand.name}”`).toContain(
        rand.priority,
      );
    }
  });

  test('eticheta din date corespunde priorității', async ({ date }) => {
    for (const rand of date) {
      expect(rand.label, `Eticheta „${rand.name}”`).toBe(
        ETICHETA[rand.priority],
      );
    }
  });
});

function estePriority(valoare: string): valoare is Priority {
  return PRIORITATI.some((p) => p === valoare);
}

test('type guard-ul validează datele brute din JSON', async ({
  tracker,
}) => {
  for (const rand of smoke) {
    expect(estePriority(rand.priority), rand.name).toBe(true);
    if (estePriority(rand.priority)) {
      await tracker.addTask(rand.name, rand.priority);
      await expect(tracker.taskRow(rand.name)).toHaveCount(1);
    }
  }
  await expect(tracker.rows).toHaveCount(5 + smoke.length);
});

test.describe('5.4 fixture-uri mici, compuse', () => {
  test('taskNou și verifica lucrează pe aceeași pagină', async ({
    taskNou,
    verifica,
    tracker,
    defaultPriority,
  }) => {
    await verifica(taskNou, {
      prioritate: ETICHETA[defaultPriority],
      finalizat: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });

  test('numeUnic folosește runId-ul worker-ului', async ({
    numeUnic,
    runId,
  }) => {
    const primul = numeUnic('Capcană');
    const alDoilea = numeUnic('Capcană');

    expect(primul).toContain(runId);
    expect(alDoilea).not.toBe(primul);
  });

  test('tracker și app folosesc aceeași pagină deschisă', async ({
    tracker,
    app,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      /total=5&finalizate=0/,
    );
  });
});

test('raport după modificări, din fixture-uri mici', async ({
  tracker,
  app,
  numeUnic,
  verifica,
}) => {
  const nume = numeUnic('Raport');
  await tracker.addTask(nume, 'high');
  await verifica(nume, { prioritate: 'Ridicată' });

  await tracker.completeTask(nume);
  await verifica(nume, { finalizat: true });

  const raport = await app.openReport();
  await expect(raport.total).toHaveText('Total: 6');
  await expect(raport.done).toHaveText('Finalizate: 1');
  await raport.close();
});
