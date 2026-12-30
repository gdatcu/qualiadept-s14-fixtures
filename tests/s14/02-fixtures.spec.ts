import { test, expect } from '../fixtures/tracker';

test('tracker vine gata deschis, cu cinci task-uri', async ({ tracker }) => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.saveButton).toBeDisabled();
});

test('testul începe direct cu acțiunea de business', async ({ tracker }) => {
  const nume = `Fixture urgent ${Date.now()}`;
  await tracker.addTask(nume, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test('fiecare test primește un tracker proaspăt', async ({ tracker }) => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeEmpty();
});

test('finalizare și ștergere doar prin tracker', async ({ tracker }) => {
  await tracker.completeTask('fugiat veniam minus');
  await expect(tracker.taskTitle('fugiat veniam minus'))
    .toContainClass('completed');

  await tracker.deleteTask('et porro tempora');
  await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(4);
});

test('expect din fixtures verifică formularul gol', async ({ tracker }) => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.errorMessage).toBeAttached();
  await expect(tracker.errorMessage).toBeHidden();
});

test('eroarea apare când golești câmpul de nume', async ({ tracker }) => {
  await tracker.taskInput.fill('Login');
  await expect(tracker.saveButton).toBeEnabled();

  await tracker.taskInput.fill('');
  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('raportul inițial arată cinci task-uri nefinalizate', async ({
  raport,
}) => {
  await expect(raport.heading).toBeVisible();
  await expect(raport.total).toHaveText('Total: 5');
  await expect(raport.done).toHaveText('Finalizate: 0');
});

test('tracker și app lucrează pe aceeași pagină', async ({ tracker, app }) => {
  const nume = `Aceeași pagină ${Date.now()}`;
  await tracker.addTask(nume);

  await expect(app.taskRow(nume)).toBeVisible();
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');
});

test('raport nou după adăugare și finalizare', async ({ app }) => {
  const nume = `Raport nou ${Date.now()}`;
  await app.addTask(nume);
  await expect(app.rows).toHaveCount(6);
  await app.completeTask(nume);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=1');

  const raportNou = await app.openReport();
  await expect(raportNou.total).toHaveText('Total: 6');
  await expect(raportNou.done).toHaveText('Finalizate: 1');
  await raportNou.close();
});

test('raportul după ștergere arată patru task-uri', async ({ app }) => {
  await app.deleteTask('et porro tempora');
  await expect(app.taskRow('et porro tempora')).toHaveCount(0);

  const raportNou = await app.openReport();
  await expect(raportNou.total).toHaveText('Total: 4');
  await expect(raportNou.done).toHaveText('Finalizate: 0');
  await raportNou.close();
});

test('verifica confirmă un task inițial nefinalizat', async ({
  verifica,
}) => {
  await verifica('quis ut nam facilis et officia qui', {
    prioritate: 'Medie',
    finalizat: false,
  });
});

test('verifica după finalizarea unui task inițial', async ({
  tracker,
  verifica,
}) => {
  await tracker.completeTask('fugiat veniam minus');

  await verifica('fugiat veniam minus', { finalizat: true });
  await verifica('delectus aut autem', { finalizat: false });
});

test('verifica pe un task scăzut, nefinalizat', async ({
  tracker,
  verifica,
}) => {
  const nume = `Minor ${Date.now()}`;
  await tracker.addTask(nume, 'low');
  await expect(tracker.rows).toHaveCount(6);

  await verifica(nume, { prioritate: 'Scăzută', finalizat: false });
});

const testInitial = test.extend<{ taskInitial: string }>({
  taskInitial: async ({ tracker }, use) => {
    const nume = 'delectus aut autem';
    // Sincronizare, nu verificare: rândul există înainte de test
    await tracker.taskRow(nume).waitFor();
    await use(nume);
  },
});

testInitial('taskInitial întoarce primul task din listă', async ({
  tracker,
  taskInitial,
  verifica,
}) => {
  await verifica(taskInitial, { prioritate: 'Medie', finalizat: false });

  await tracker.completeTask(taskInitial);
  await verifica(taskInitial, { finalizat: true });
});

import type { GhidRapid } from '../pages/GhidRapid';

const testGhid = test.extend<{ ghid: GhidRapid }>({
  ghid: async ({ app }, use) => {
    await use(app.ghid);
  },
});

testGhid('ghid se confirmă cu butonul Am înțeles', async ({ ghid }) => {
  await expect(ghid.heading).toBeVisible();
  await expect(ghid.status).toBeHidden();

  await ghid.acknowledge();
  await expect(ghid.status).toHaveText('Ghid citit ✓');
  await expect(ghid.ackButton).toBeDisabled();
});

import type { Priority } from '../pages/TaskTrackerPage';
import type { EtichetaPrioritate } from '../fixtures/tracker';

const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test('verifica acceptă toate cele trei etichete', async ({
  tracker,
  verifica,
}) => {
  const prioritati: Priority[] = ['low', 'medium', 'high'];
  const baza = Date.now();

  for (const [i, prioritate] of prioritati.entries()) {
    const nume = `Etichetă ${prioritate} ${baza}`;
    await tracker.addTask(nume, prioritate);
    await expect(tracker.rows).toHaveCount(6 + i);
    await verifica(nume, { prioritate: ETICHETA[prioritate] });
  }

  await expect(tracker.rows).toHaveCount(8);
});

test.describe('Suita S13 rescrisă pe fixture-uri', () => {
  test('task inițial verificat fără helper importat', async ({
    tracker,
    verifica,
  }) => {
    await expect(tracker.rows).toHaveCount(5);
    await verifica('quis ut nam facilis et officia qui', {
      prioritate: 'Medie',
      finalizat: false,
    });
  });

  test('task urgent finalizat, verificat prin fixture', async ({
    tracker,
    verifica,
  }) => {
    const nume = `Urgent ${Date.now()}`;
    await tracker.addTask(nume, 'high');
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(nume);

    await verifica(nume, { prioritate: 'Ridicată', finalizat: true });
  });
});
