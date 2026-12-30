import { test, expect } from '../fixtures/date';
import negative from '../data/negative.json';

interface CazNegativ {
  caz: string;
  valoare: string;
}

const cazuri: CazNegativ[] = negative;

test.describe('Validare – nume invalide din negative.json', () => {
  for (const rand of cazuri) {
    test(`respinge numele: ${rand.caz}`, async ({ tracker }) => {
      await tracker.taskInput.fill('Text temporar');
      await tracker.taskInput.fill(rand.valoare);

      await expect(tracker.errorMessage).toBeVisible();
      await expect(tracker.saveButton).toBeDisabled();
      await expect(tracker.rows).toHaveCount(5);
    });
  }
});

test.describe('Validare – revenire după un nume invalid', () => {
  for (const rand of cazuri) {
    test(`eroarea dispare după cazul: ${rand.caz}`, async ({ tracker }) => {
      await tracker.taskInput.fill('Text temporar');
      await tracker.taskInput.fill(rand.valoare);
      await expect(tracker.errorMessage).toBeVisible();

      await tracker.taskInput.fill('Nume valid după eroare');
      await expect(tracker.errorMessage).toBeHidden();
      await expect(tracker.saveButton).toBeEnabled();
    });
  }
});
