import { test, expect } from '../fixtures';

test.describe('Task Tracker – raport și ghid pe fixture-uri', () => {
  test('raportul inițial numără 5 task-uri nefinalizate', async ({
    raport,
  }) => {
    await expect(raport.heading).toBeVisible();
    await expect(raport.total).toHaveText('Total: 5');
    await expect(raport.done).toHaveText('Finalizate: 0');
  });

  test('raportul deschis după bifare numără task-ul', async ({ app }) => {
    await app.completeTask('delectus aut autem');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );

    const raport = await app.openReport();
    await expect(raport.done).toHaveText('Finalizate: 1');
    await raport.close();
  });

  test('ghidul rapid confirmă citirea', async ({ app }) => {
    await expect(app.ghid.heading).toBeVisible();
    await expect(app.ghid.status).toBeHidden();

    await app.ghid.acknowledge();
    await expect(app.ghid.status).toHaveText('Ghid citit ✓');
    await expect(app.ghid.ackButton).toBeDisabled();
  });
});
