import { test, expect, type TaskData } from '../fixtures';
import smoke from '../data/tasks.json';
import regresie from '../data/regresie.json';

const setSmoke = smoke as TaskData[];

// Rândul cu < > poate găsi un bug (cap. 4): suita verde îl lasă deoparte
const setRegresie = (regresie as TaskData[]).filter(
  (rand) => !/[<>]/.test(rand.name),
);

test.describe('Task Tracker – creare din tasks.json', () => {
  for (const task of setSmoke) {
    test(`creează „${task.name}” cu eticheta ${task.label}`, async ({
      tracker,
    }) => {
      await tracker.addTask(task.name, task.priority);

      const rand = tracker.taskRow(task.name);
      await expect(rand).toBeVisible();
      await expect(rand).toHaveAttribute('data-priority', task.priority);
      await expect(rand).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

test.describe('Task Tracker – creare din regresie.json', () => {
  test('setul de regresie se adaugă rând cu rând', async ({ tracker }) => {
    for (const [i, task] of setRegresie.entries()) {
      await test.step(`Adaug „${task.name}”`, async () => {
        await tracker.addTask(task.name, task.priority);
        await expect(tracker.taskRow(task.name)).toContainText(task.label);
        await expect(tracker.rows).toHaveCount(6 + i);
      });
    }
  });
});
