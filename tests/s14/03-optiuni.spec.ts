import { test, expect } from '../fixtures/avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { EtichetaPrioritate } from '../fixtures/tracker';

const ETICHETA: Record<Priority, EtichetaPrioritate> = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
};

test.describe('3.3 opțiunea din proiect', () => {
  test('taskNou folosește prioritatea din proiect', async ({
    tracker,
    taskNou,
    defaultPriority,
    verifica,
  }) => {
    // verifica compară și data-priority, și eticheta afișată
    await verifica(taskNou, {
      prioritate: ETICHETA[defaultPriority],
      finalizat: false,
    });
    await expect(tracker.rows).toHaveCount(6);
  });
});

test.describe('3.3 opțiunea suprascrisă cu test.use', () => {
  test.use({ defaultPriority: 'high' });

  test('taskNou devine urgent în acest describe', async ({
    taskNou,
    defaultPriority,
    verifica,
  }) => {
    expect(defaultPriority).toBe('high');
    await verifica(taskNou, { prioritate: 'Ridicată' });
  });
});

test.describe('Exercițiul 3.3 – prioritate scăzută', () => {
  test.use({ defaultPriority: 'low' });

  test('taskNou cu prioritate scăzută', async ({ taskNou, verifica }) => {
    await verifica(taskNou, { prioritate: 'Scăzută', finalizat: false });
  });

  test.describe('revenire la valoarea din config', () => {
    test.use({ defaultPriority: undefined });

    test('taskNou revine la prioritatea proiectului', async ({
      taskNou,
      defaultPriority,
      verifica,
    }) => {
      expect(defaultPriority).not.toBe('low');
      await verifica(taskNou, { prioritate: ETICHETA[defaultPriority] });
    });
  });
});
