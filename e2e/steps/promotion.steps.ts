import { expect, type Page } from '@playwright/test';
import { Given, Then, When, type FicheEnCours } from './fixtures';

const COMPLEXITE_CYCLOMATIQUE = 'Complexité cyclomatique maximale';

function moduleDe(fiche: FicheEnCours): string {
  if (fiche.module === undefined) {
    throw new Error('Aucune fiche créée dans ce scénario.');
  }
  return fiche.module;
}

function ficheDeLaSession(page: Page, module: string) {
  return page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: module, exact: true }) });
}

Given(
  'je crée une fiche {string} sur la complexité cyclomatique avec un seuil de {int}',
  async ({ page, ficheEnCours }, module: string, seuil: number) => {
    await page.goto('/');
    await page.getByLabel('Module', { exact: true }).fill(module);
    await page.getByLabel('Métrique').selectOption({ label: COMPLEXITE_CYCLOMATIQUE });
    await page.getByLabel('Seuil', { exact: true }).fill(String(seuil));
    await page.getByRole('button', { name: 'Créer la fiche' }).click();

    await expect(page.getByText('Fiche créée.')).toBeVisible();
    await expect(page.getByRole('cell', { name: module, exact: true })).toBeVisible();
    ficheEnCours.module = module;
  },
);

When('je démarre la session de revue du jour', async ({ page }) => {
  await page.getByRole('button', { name: 'Démarrer la session du jour' }).click();
  await expect(page.getByRole('heading', { name: /^Session du / })).toBeVisible();
});

When(
  'je saisis la mesure {int} pour cette fiche',
  async ({ page, ficheEnCours }, mesure: number) => {
    const fiche = ficheDeLaSession(page, moduleDe(ficheEnCours));
    await fiche.getByLabel('Mesure', { exact: true }).fill(String(mesure));
  },
);

When('je valide la revue', async ({ page, ficheEnCours }) => {
  const fiche = ficheDeLaSession(page, moduleDe(ficheEnCours));
  await fiche.getByRole('button', { name: 'Valider la revue' }).click();
  await expect(fiche.getByText(/^Revue enregistrée/)).toBeVisible();
});

Then('la fiche est au niveau {int}', async ({ page, ficheEnCours }, niveau: number) => {
  // Le tableau des fiches n'est relu qu'au chargement de la page.
  await page.reload();
  const ligne = page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: moduleDe(ficheEnCours), exact: true }) });
  await expect(ligne).toHaveCount(1);
  await expect(ligne.getByText(`Niveau ${niveau}`, { exact: true })).toBeVisible();
});
