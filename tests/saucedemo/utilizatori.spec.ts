import { test, expect } from '../fixtures/saucedemo';
import type { SauceUser } from '../pages/saucedemo/LoginPage';
import utilizatori from '../data/utilizatori.json';

interface UtilizatorData {
  caz: string;
  user: SauceUser;
  parola?: string;
  rezultat: 'inventar' | 'blocat' | 'login';
}

const randuri = utilizatori as UtilizatorData[];
const cuRezultat = (rezultat: UtilizatorData['rezultat']) =>
  randuri.filter((rand) => rand.rezultat === rezultat);

test.describe('SauceDemo – login din utilizatori.json', () => {
  for (const rand of cuRezultat('inventar')) {
    test(`${rand.caz} (${rand.user}) ajunge în inventar`, async ({
      loginPage,
    }) => {
      const inventar = await loginPage.login(rand.user);
      await expect(inventar.product('Sauce Labs Backpack')).toBeVisible();
    });
  }

  for (const rand of cuRezultat('blocat')) {
    test(`${rand.caz} (${rand.user}) vede mesajul locked out`, async ({
      loginPage,
    }) => {
      await loginPage.submit(rand.user, rand.parola);
      await expect(loginPage.errorMessage).toBeVisible();
    });
  }

  for (const rand of cuRezultat('login')) {
    test(`${rand.caz} (${rand.user}) rămâne pe login`, async ({
      loginPage,
    }) => {
      await loginPage.submit(rand.user, rand.parola);
      await expect(loginPage.loginButton).toBeVisible();
    });
  }
});

test.describe('SauceDemo – fixture-ul inventar', () => {
  test('inventarul pornește cu rucsacul vizibil', async ({ inventar }) => {
    await expect(inventar.product('Sauce Labs Backpack')).toBeVisible();
  });

  test('rucsacul adăugat aprinde insigna coșului', async ({
    inventar,
  }) => {
    await inventar.addToCart('Sauce Labs Backpack');

    await expect(inventar.removeButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventar.cartBadge).toHaveText('1');
  });

  test('sortarea crescătoare după preț începe cu 7.99', async ({
    inventar,
  }) => {
    await inventar.sortBy('Price (low to high)');
    await expect(inventar.firstItem).toContainText('$7.99');
  });
});
