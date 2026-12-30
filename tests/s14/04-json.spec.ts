import { test, expect } from '../fixtures/date';
import type { Priority } from '../pages/TaskTrackerPage';
import tasks from '../data/tasks.json';

interface TaskData {
  name: string;
  priority: Priority;
  label: string;
}

const taskData = tasks as TaskData[];

test.describe('Task Tracker – task-uri din tasks.json', () => {
  for (const task of taskData) {
    test(`creează task-ul „${task.name}”`, async ({ tracker }) => {
      await tracker.addTask(task.name, task.priority);

      const rand = tracker.taskRow(task.name);
      await expect(rand).toBeVisible();
      await expect(rand).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});

import regresie from '../data/regresie.json';

const urgente = (regresie as TaskData[]).filter(
  (task) => task.priority === 'high',
);

test.describe('Task Tracker – regresie, doar prioritate mare', () => {
  for (const task of urgente) {
    test(`regresie urgentă: „${task.name}”`, async ({ tracker }) => {
      await tracker.addTask(task.name, task.priority);

      const rand = tracker.taskRow(task.name);
      await expect(rand).toBeVisible();
      await expect(rand).toContainText(task.label);
      await expect(tracker.rows).toHaveCount(6);
    });
  }
});
