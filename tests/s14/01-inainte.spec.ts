import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Punctul de plecare S14: așa începea fiecare fișier din S13
test.describe('Task Tracker – suita S13, cu beforeEach', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('pornește cu cele 5 task-uri inițiale', async () => {
    await expect(tracker.taskRow('delectus aut autem')).toBeVisible();
    await expect(tracker.taskRow('et porro tempora')).toBeVisible();
  });

  test('adaugă un task cu prioritate ridicată', async () => {
    const nume = 'Înainte: task urgent din beforeEach';
    await tracker.addTask(nume, 'high');

    await expect(tracker.taskRow(nume)).toContainText('Ridicată');
    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('finalizează un task inițial', async () => {
    const titlu = tracker.taskTitle('delectus aut autem');
    await tracker.completeTask('delectus aut autem');

    await expect(titlu).toContainClass('completed');
  });

  test('șterge un task inițial', async () => {
    await tracker.deleteTask('et porro tempora');

    await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

// Al doilea grup: același setup, copiat a doua oară
test.describe('Task Tracker – al doilea grup din S13', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('adaugă un task cu prioritate scăzută', async () => {
    const nume = 'Înainte: task cu prioritate scăzută';
    await tracker.addTask(nume, 'low');

    await expect(tracker.taskRow(nume)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });
});
