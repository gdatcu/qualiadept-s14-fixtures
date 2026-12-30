import { test as baza } from './date';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

export { expect } from './date';

type FixtureWorkbook = {
  trackerWb: TaskTrackerPage;
  numeInvalid: (valoare: string) => Promise<void>;
};

export const test = baza.extend<FixtureWorkbook>({
  // Forma temei M14: pregătire, await use, fără curățare
  trackerWb: async ({ page }, use) => {
    const tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await use(tracker);
  },

  // Fixture-funcție, ca verifica: testul doar o apelează
  numeInvalid: async ({ tracker }, use) => {
    await use(async (valoare) => {
      await baza.step(`Scriu numele invalid „${valoare}”`, async () => {
        await tracker.taskInput.fill('Text temporar');
        await tracker.taskInput.fill(valoare);
      });
    });
  },
});
