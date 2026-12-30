import { test, expect } from '../fixtures';
import negative from '../data/negative.json';

test.describe('Task Tracker – validare negativă din date', () => {
  for (const rand of negative) {
    test(`numele invalid (${rand.caz}) nu se poate salva`, async ({
      tracker,
    }) => {
      // Mesajul apare doar după ce câmpul a avut un text
      await tracker.taskInput.fill('Text temporar');
      await tracker.taskInput.fill(rand.valoare);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});
