import { test, expect, type TaskData } from '../fixtures/date';
import tasks from '../data/tasks.json';

const taskData = tasks as TaskData[];

test.beforeEach(async ({ tracker }) => {
  await expect(tracker.rows).toHaveCount(5);
});

for (const task of taskData) {
  test.describe(`rândul „${task.name}”`, () => {
    test.beforeEach(async ({ tracker }) => {
      await tracker.addTask(task.name, task.priority);
      await expect(tracker.taskRow(task.name)).toBeVisible();
    });

    test(`finalizează „${task.name}”`, async ({ tracker, verifica }) => {
      await tracker.completeTask(task.name);
      await verifica(task.name, { finalizat: true });
      await expect(tracker.rows).toHaveCount(6);
    });

    test(`șterge „${task.name}”`, async ({ tracker }) => {
      await tracker.deleteTask(task.name);
      await expect(tracker.taskRow(task.name)).toHaveCount(0);
      await expect(tracker.rows).toHaveCount(5);
    });
  });
}
