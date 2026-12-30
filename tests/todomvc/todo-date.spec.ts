import { test, expect } from '../fixtures/todomvc';
import todos from '../data/todos.json';

test.describe('TodoMVC – câte un test pe fiecare text', () => {
  for (const text of todos) {
    test(`adaugă „${text}” într-o listă goală`, async ({ todoPage }) => {
      await todoPage.addTodo(text);

      await expect(todoPage.todoItem(text)).toBeVisible();
      await expect(todoPage.items).toHaveCount(1);
    });
  }
});

test.describe('TodoMVC – toată lista din todos.json', () => {
  test('toate textele din date apar în listă și în contor', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);

    await expect(todoPage.items).toHaveCount(todos.length);
    await expect(todoPage.counter).toContainText(String(todos.length));
  });

  test('filtrul Active ascunde primul text bifat', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);
    await todoPage.toggleTodo(todos[0]);
    await todoPage.filterBy('Active');

    await expect(todoPage.items).toHaveCount(todos.length - 1);
    await expect(todoPage.todoItem(todos[0])).toHaveCount(0);
  });

  test('Clear completed golește lista după Mark all', async ({
    todoPage,
  }) => {
    await todoPage.addTodos(...todos);
    await todoPage.completeAll();
    await todoPage.clearCompleted();

    await expect(todoPage.items).toHaveCount(0);
  });
});
