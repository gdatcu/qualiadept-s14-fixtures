import { test as baza } from './avansate';
import type { Priority } from '../pages/TaskTrackerPage';
import type { OptiuniAvansate } from './avansate';
import smoke from '../data/tasks.json';
import regresie from '../data/regresie.json';

export { expect } from './avansate';

export interface TaskData {
  name: string;
  priority: Priority;
  label: string;
}

export type SetDate = 'smoke' | 'regresie';

export type OptiuniDate = {
  setDate: SetDate;
};

export type OptiuniS14 = OptiuniAvansate & OptiuniDate;

const SETURI: Record<SetDate, TaskData[]> = {
  smoke: smoke as TaskData[],
  regresie: regresie as TaskData[],
};

export const test = baza.extend<OptiuniDate & { date: TaskData[] }>({
  setDate: ['smoke', { option: true }],
  date: async ({ setDate }, use) => {
    await use(SETURI[setDate]);
  },
});
