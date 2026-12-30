import { test, expect } from '../fixtures';

test.describe('Task Tracker – CRUD pe fixture-uri', () => {
  test('finalizează un task inițial și îl verifică', async ({
    tracker,
    verifica,
  }) => {
    await tracker.completeTask('et porro tempora');

    await verifica('et porro tempora', {
      prioritate: 'Medie',
      finalizat: true,
    });
  });

  test('task-ul pregătit de fixture se poate finaliza', async ({
    tracker,
    taskNou,
    verifica,
  }) => {
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(taskNou);

    await verifica(taskNou, { finalizat: true });
  });

  test('șterge un task creat cu nume unic', async ({
    tracker,
    numeUnic,
    verifica,
  }) => {
    const nume = numeUnic('De șters');
    await tracker.addTask(nume, 'low');
    await verifica(nume, { prioritate: 'Scăzută' });

    await tracker.deleteTask(nume);
    await expect(tracker.taskRow(nume)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});
