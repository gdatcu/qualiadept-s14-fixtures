import { test, expect, type TaskData } from '../fixtures/date';

// Rândul cu < și > rămâne pentru investigația locală (4.11, Ex. 3)
const faraHtml = (task: TaskData) => !/[<>]/.test(task.name);

test('creează task-urile din setul de date curent', async ({
  tracker,
  date,
  setDate,
}) => {
  const randuri = date.filter(faraHtml);

  for (const task of randuri) {
    await test.step(`${setDate}: ${task.name}`, async () => {
      await tracker.addTask(task.name, task.priority);

      const rand = tracker.taskRow(task.name);
      await expect(rand).toBeVisible();
      await expect(rand).toContainText(task.label);
    });
  }

  await expect(tracker.rows).toHaveCount(5 + randuri.length);
});

test('finalizează setul curent și verifică raportul', async ({
  tracker,
  app,
  date,
  verifica,
}) => {
  const randuri = date.filter(faraHtml);

  for (const task of randuri) {
    await test.step(`finalizez „${task.name}”`, async () => {
      await tracker.addTask(task.name, task.priority);
      await expect(tracker.taskRow(task.name)).toBeVisible();
      await tracker.completeTask(task.name);
      await verifica(task.name, { finalizat: true });
    });
  }

  const raport = await app.openReport();
  await expect(raport.total).toHaveText(`Total: ${5 + randuri.length}`);
  await expect(raport.done).toHaveText(`Finalizate: ${randuri.length}`);
  await raport.close();
});
