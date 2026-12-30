import { test, expect } from '../fixtures';

test.describe('Task Tracker – smoke pe fixture-uri', () => {
  test('lista pornește cu cele 5 task-uri inițiale', async ({
    tracker,
  }) => {
    await expect(tracker.spinner).toBeHidden();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('primul task inițial este Medie și nebifat', async ({
    verifica,
  }) => {
    await verifica('delectus aut autem', {
      prioritate: 'Medie',
      finalizat: false,
    });
  });

  test('formularul pornește gol, cu prioritatea Medie', async ({
    tracker,
  }) => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
