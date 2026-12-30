import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/saucedemo/LoginPage';
import type { InventoryPage } from '../pages/saucedemo/InventoryPage';

type SauceFixtures = {
  loginPage: LoginPage;
  inventar: InventoryPage;
};

export const test = base.extend<SauceFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  inventar: async ({ loginPage }, use) => {
    // login() așteaptă primul produs, apoi întoarce inventarul
    const inventar = await loginPage.login('standard_user');
    await use(inventar);
  },
});

export { expect };
