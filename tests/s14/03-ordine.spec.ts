import { test as baza } from '../fixtures/avansate';

type FixtureOrdine = {
  autoTest: void;
  pentruHook: string;
  pentruTest: string;
};

type WorkerOrdine = {
  autoWorker: void;
};

const test = baza.extend<FixtureOrdine, WorkerOrdine>({
  autoWorker: [
    async ({}, use) => {
      console.log('auto de worker: pregătire');
      await use();
      console.log('auto de worker: curățare');
    },
    { scope: 'worker', auto: true },
  ],

  autoTest: [
    async ({}, use) => {
      console.log('  auto de test: pregătire');
      await use();
      console.log('  auto de test: curățare');
    },
    { auto: true },
  ],

  pentruHook: async ({}, use) => {
    console.log('  cerut de beforeEach: pregătire');
    await use('hook');
    console.log('  cerut de beforeEach: curățare');
  },

  pentruTest: async ({}, use) => {
    console.log('  cerut de test: pregătire');
    await use('test');
    console.log('  cerut de test: curățare');
  },
});

test.beforeAll(async () => {
  console.log('beforeAll');
});

test.beforeEach(async ({ pentruHook }) => {
  console.log(`  beforeEach (primește ${pentruHook})`);
});

test.afterEach(async () => {
  console.log('  afterEach');
});

test.afterAll(async () => {
  console.log('afterAll');
});

test('ordinea pentru un test care cere un fixture', async ({
  pentruTest,
}) => {
  console.log(`  TEST (primește ${pentruTest})`);
});

test('ordinea pentru un test fără fixture-uri', async () => {
  console.log('  TEST (nu cere nimic)');
});

test('ordinea când testul cere și fixture-ul hook-ului', async ({
  pentruHook,
  pentruTest,
}) => {
  console.log(`  TEST (primește ${pentruHook} și ${pentruTest})`);
});
