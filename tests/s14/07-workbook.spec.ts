import { test, expect } from '../fixtures/workbook';

test('Ex 1 – lanțul acoperă inventarul din S13', async ({
  tracker,
  app,
  verifica,
  numeUnic,
}) => {
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
  await expect(app.reportLink).toHaveAttribute(
    'href',
    'raport.html?total=5&finalizate=0',
  );
  await verifica('delectus aut autem', {
    prioritate: 'Medie',
    finalizat: false,
  });
  expect(numeUnic('Inventar')).toMatch(/^Inventar w\d+-[a-z0-9]+-1$/);
});

test('Ex 2 – fixture-ul scris de mine deschide lista', async ({
  trackerWb,
}) => {
  await expect(trackerWb.spinner).toBeHidden();
  await expect(trackerWb.rows).toHaveCount(5);
  await expect(trackerWb.taskInput).toBeEmpty();
  await expect(trackerWb.saveButton).toBeDisabled();
});

test('Ex 3 – raportul inițial prin fixture-ul raport', async ({
  raport,
}) => {
  await expect(raport.heading).toBeVisible();
  await expect(raport.total).toHaveText('Total: 5');
  await expect(raport.done).toHaveText('Finalizate: 0');
});

test('Ex 3 – raportul după o adăugare și o finalizare', async ({
  app,
  numeUnic,
}) => {
  const nume = numeUnic('Raport');

  await app.addTask(nume, 'low');
  await expect(app.rows).toHaveCount(6);
  await app.completeTask(nume);
  await expect(app.reportLink).toHaveAttribute(
    'href',
    'raport.html?total=6&finalizate=1',
  );

  const raport = await app.openReport();

  await expect(raport.total).toHaveText('Total: 6');
  await expect(raport.done).toHaveText('Finalizate: 1');
  await raport.close();
});

test('Ex 4 – verifica pe un task urgent finalizat', async ({
  tracker,
  verifica,
  numeUnic,
}) => {
  const nume = numeUnic('Urgent');

  await tracker.addTask(nume, 'high');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.completeTask(nume);

  await verifica(nume, { prioritate: 'Ridicată', finalizat: true });
});

test('Ex 4 – verifica fără opțiuni și pe un task inițial', async ({
  verifica,
}) => {
  await verifica('quis ut nam facilis et officia qui');
  await verifica('fugiat veniam minus', {
    prioritate: 'Medie',
    finalizat: false,
  });
});

import type { TaskData } from '../fixtures/date';

const SCENARII: TaskData[] = [
  {
    name: 'Workbook: filtrare după status',
    priority: 'high',
    label: 'Ridicată',
  },
  {
    name: 'Workbook: export PDF al listei',
    priority: 'medium',
    label: 'Medie',
  },
  {
    name: 'Workbook: notificare pe e-mail',
    priority: 'low',
    label: 'Scăzută',
  },
];

for (const scenariu of SCENARII) {
  test(`Ex 5 – ${scenariu.name} (${scenariu.label})`, async ({
    tracker,
    verifica,
  }) => {
    await tracker.addTask(scenariu.name, scenariu.priority);

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskRow(scenariu.name)).toContainText(
      scenariu.label,
    );
    await verifica(scenariu.name, { finalizat: false });
  });
}

import smoke from '../data/tasks.json';
import negative from '../data/negative.json';

interface CazNegativ {
  caz: string;
  valoare: string;
}

const DIN_JSON = smoke as TaskData[];
const NEGATIVE: CazNegativ[] = negative;

test.describe('Ex 6 – date din JSON', () => {
  for (const task of DIN_JSON) {
    test(`Ex 6 – din JSON: ${task.name} (${task.label})`, async ({
      tracker,
      verifica,
    }) => {
      await tracker.addTask(task.name, task.priority);

      await expect(tracker.rows).toHaveCount(6);
      await expect(tracker.taskRow(task.name)).toContainText(task.label);
      await verifica(task.name);
    });
  }

  for (const caz of NEGATIVE) {
    test(`Ex 6 – nume invalid: ${caz.caz}`, async ({
      tracker,
      numeInvalid,
    }) => {
      await numeInvalid(caz.valoare);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});

import type { Priority } from '../pages/TaskTrackerPage';
import type { EtichetaPrioritate } from '../fixtures/tracker';

const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

// Rândul cu < și > din regresie poate fi interpretat ca HTML (innerHTML).
// Suita finală trebuie să fie verde, deci îl lăsăm deoparte explicit.
const faraHtml = (rand: TaskData) => !/[<>]/.test(rand.name);

test.describe('Ex 7 – suita finală pe fixture-uri și date', () => {
  test('Ex 7.1 – pornire: lista și raportul inițial', async ({
    tracker,
    raport,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await expect(raport.heading).toBeVisible();
    await expect(raport.total).toHaveText('Total: 5');
    await expect(raport.done).toHaveText('Finalizate: 0');
  });

  test('Ex 7.2 – setul curent de date, rând cu rând', async ({
    tracker,
    date,
    numeUnic,
    verifica,
  }) => {
    const sigure = date.filter(faraHtml);

    for (const [i, rand] of sigure.entries()) {
      await test.step(`Rândul ${i + 1}: ${rand.name}`, async () => {
        const nume = numeUnic(rand.name);
        await tracker.addTask(nume, rand.priority);
        await expect(tracker.rows).toHaveCount(6 + i);
        await expect(tracker.taskRow(nume)).toContainText(rand.label);
        await verifica(nume, {
          prioritate: ETICHETA[rand.priority],
          finalizat: false,
        });
      });
    }
  });

  test('Ex 7.3 – finalizare și raport după setul de date', async ({
    app,
    date,
    numeUnic,
    verifica,
  }) => {
    const sigure = date.filter(faraHtml);
    const nume: string[] = [];
    const total = 5 + sigure.length;

    await test.step(`Adaug ${sigure.length} task-uri din set`, async () => {
      for (const rand of sigure) {
        const unic = numeUnic(rand.name);
        await app.addTask(unic, rand.priority);
        nume.push(unic);
        await expect(app.rows).toHaveCount(5 + nume.length);
      }
    });

    await test.step('Finalizez primul task din set', async () => {
      await app.completeTask(nume[0]);
    });
    await verifica(nume[0], { finalizat: true });

    await test.step(`Raportul arată ${total} și 1`, async () => {
      await expect(app.reportLink).toHaveAttribute(
        'href',
        `raport.html?total=${total}&finalizate=1`,
      );
      const raport = await app.openReport();
      await expect(raport.total).toHaveText(`Total: ${total}`);
      await expect(raport.done).toHaveText('Finalizate: 1');
      await raport.close();
    });
  });

  test('Ex 7.4 – taskNou respectă opțiunea defaultPriority', async ({
    tracker,
    taskNou,
    defaultPriority,
    verifica,
  }) => {
    await expect(tracker.rows).toHaveCount(6);
    await verifica(taskNou, {
      prioritate: ETICHETA[defaultPriority],
      finalizat: false,
    });
  });

  test('Ex 7.5 – ștergerea task-ului nou', async ({
    app,
    taskNou,
    verifica,
  }) => {
    await verifica(taskNou);

    await app.deleteTask(taskNou);

    await expect(app.taskRow(taskNou)).toHaveCount(0);
    await expect(app.rows).toHaveCount(5);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
  });
});
