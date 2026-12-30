import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';

type RandTask = { name: string; priority: Priority; label: string };

const taskuri: RandTask[] = [
  { name: 'Buclă: import CSV', priority: 'high', label: 'Ridicată' },
  { name: 'Buclă: filtrare status', priority: 'medium', label: 'Medie' },
  { name: 'Buclă: arhivare automată', priority: 'low', label: 'Scăzută' },
];

for (const task of taskuri) {
  test(`creează „${task.name}” (${task.label})`, async ({ tracker }) => {
    await tracker.addTask(task.name, task.priority);

    const rand = tracker.taskRow(task.name);
    await expect(rand).toBeVisible();
    await expect(rand).toContainText(task.label);
    await expect(tracker.rows).toHaveCount(6);
  });
}

taskuri.forEach(({ name, priority }) => {
  test(`finalizează „${name}” după creare`, async ({ tracker, verifica }) => {
    await tracker.addTask(name, priority);
    await expect(tracker.taskRow(name)).toBeVisible();

    await tracker.completeTask(name);
    await verifica(name, { finalizat: true });
  });
});
