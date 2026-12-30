import { test as baza } from './tracker';
import type { Priority } from '../pages/TaskTrackerPage';

export { expect } from './tracker';

export type OptiuniAvansate = {
  defaultPriority: Priority;
};

type FixtureAvansate = {
  numeUnic: (prefix: string) => string;
  taskNou: string;
  eroriConsola: string[];
};

type FixtureWorker = {
  runId: string;
};

export const test = baza.extend<
  OptiuniAvansate & FixtureAvansate,
  FixtureWorker
>({
  defaultPriority: ['medium', { option: true }],

  runId: [
    async ({}, use, workerInfo) => {
      const id = Date.now().toString(36);
      await use(`w${workerInfo.workerIndex}-${id}`);
    },
    { scope: 'worker' },
  ],

  numeUnic: async ({ runId }, use) => {
    let contor = 0;
    await use((prefix) => `${prefix} ${runId}-${++contor}`);
  },

  taskNou: [
    async ({ tracker, numeUnic, defaultPriority }, use) => {
      const nume = numeUnic('Task');
      await tracker.addTask(nume, defaultPriority);
      await tracker.taskRow(nume).waitFor();
      await use(nume);
    },
    { title: 'task nou cu prioritatea implicită' },
  ],

  eroriConsola: [
    async ({ page }, use, testInfo) => {
      const erori: string[] = [];
      page.on('console', (mesaj) => {
        if (mesaj.type() === 'error') erori.push(mesaj.text());
      });
      page.on('pageerror', (eroare) => erori.push(eroare.message));
      await use(erori);
      if (erori.length > 0) {
        await testInfo.attach('erori-consola.txt', {
          body: erori.join('\n'),
          contentType: 'text/plain',
        });
      }
    },
    { auto: true, box: true },
  ],
});
