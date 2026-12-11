import { test, expect } from '@playwright/test';

test.describe('CP-009: Credenciales inválidas', () => {

  test('rechaza contraseña incorrecta y usuario inexistente', async ({ page }) => {

    // Contraseña incorrecta
    await page.goto('https://localhost:7250/');

    await page.getByRole('textbox', { name: 'Usuario' })
      .fill('admin@avalos.com');

    await page.getByRole('textbox', { name: 'Contraseña' })
      .fill('ContraseñaIncorrecta');

    await page.getByRole('button', {
      name: 'Iniciar Sesión'
    }).click();

    await expect(
      page.getByText('Usuario o contraseña incorrectos.')
    ).toBeVisible();

    await page.goto('https://localhost:7250/Clientes/Index');

    await expect(
      page.getByRole('button', { name: 'Iniciar Sesión' })
    ).toBeVisible();

    // Usuario inexistente
    await page.goto('https://localhost:7250/');

    await page.getByRole('textbox', { name: 'Usuario' })
      .fill('noexiste@avalos.com');

    await page.getByRole('textbox', { name: 'Contraseña' })
      .fill('Password123');

    await page.getByRole('button', {
      name: 'Iniciar Sesión'
    }).click();

    await expect(
      page.getByText('Usuario o contraseña incorrectos.')
    ).toBeVisible();

    await page.goto('https://localhost:7250/Clientes/Index');

    await expect(
      page.getByRole('button', { name: 'Iniciar Sesión' })
    ).toBeVisible();
  });

});