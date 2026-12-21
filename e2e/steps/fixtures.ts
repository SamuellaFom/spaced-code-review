import { test as base, createBdd } from 'playwright-bdd';

export interface FicheEnCours {
  module?: string;
}

export const test = base.extend<{ ficheEnCours: FicheEnCours }>({
  ficheEnCours: async ({}, use) => {
    await use({});
  },
});

export const { Given, When, Then } = createBdd(test);
