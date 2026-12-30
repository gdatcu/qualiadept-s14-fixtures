import { test as base, expect } from '@playwright/test';
import { TodoPage } from '../pages/todomvc/TodoPage';

type TodoFixtures = {
  todoPage: TodoPage;
};

export const test = base.extend<TodoFixtures>({
  todoPage: async ({ page }, use) => {
    const todoPage = new TodoPage(page);
    // goto() navighează la './': păstrează /todomvc/ din baseURL
    await todoPage.goto();
    await use(todoPage);
  },
});

export { expect };
