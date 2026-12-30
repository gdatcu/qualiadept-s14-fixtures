import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';
import type { EtichetaPrioritate } from '../fixtures/tracker';
import tasks from '../data/tasks.json';

interface RandVerificat {
  name: string;
  priority: Priority;
  label: EtichetaPrioritate;
}

const randuri = tasks as RandVerificat[];

for (const task of randuri) {
  test(`verifică prioritatea pentru „${task.name}”`, async ({
    tracker,
    verifica,
  }) => {
    await tracker.addTask(task.name, task.priority);
    await verifica(task.name, {
      prioritate: task.label,
      finalizat: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });
}

import negative from '../data/negative.json';

for (const rand of negative) {
  test(`recuperare după cazul: ${rand.caz}`, async ({ tracker }) => {
    const nume = `Recuperare după „${rand.caz}”`;
    await tracker.taskInput.fill('Text temporar');
    await tracker.taskInput.fill(rand.valoare);
    await expect(tracker.errorMessage).toBeVisible();

    await tracker.addTask(nume, 'low');
    await expect(tracker.errorMessage).toBeHidden();
    await expect(tracker.taskRow(nume)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });
}

import regresie from '../data/regresie.json';

const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test('datele smoke și regresie sunt coerente', async () => {
  const toate = [...tasks, ...regresie] as RandVerificat[];
  const nume = toate.map((task) => task.name);

  expect(new Set(nume).size, 'Numele trebuie să fie unice').toBe(
    nume.length,
  );
  for (const task of toate) {
    expect(ETICHETA[task.priority], task.name).toBe(task.label);
  }
});
