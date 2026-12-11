import { test, expect } from '@playwright/test';

test.describe('CP-010: Control de acceso por rol', () => {

  test('solo administrador accede a Auditoría y Adhesiones en Mora', async ({ page }) => {

    // ==============================
    // ADMINISTRADOR
    // ==============================

    await page.goto('https://localhost:7250/');

    await page.getByRole('textbox', { name: 'Usuario' })
      .fill('admin@avalos.com');

    await page.getByRole('textbox', { name: 'Contraseña' })
      .fill('Admin123');

    await page.getByRole('button', {
      name: 'Iniciar Sesión'
    }).click();

    // Auditoría
    await page.goto('https://localhost:7250/Auditoria/Index');

    await expect(page).toHaveURL(/Auditoria/i);

    // Adhesiones en Mora
    await page.goto('https://localhost:7250/Adhesiones/EnMora');

    await expect(page).toHaveURL(/EnMora/i);

    // ==============================
    // CERRAR SESIÓN
    // ==============================

    await page.goto('https://localhost:7250/Home/Logout');

    await expect(
      page.getByRole('button', { name: 'Iniciar Sesión' })
    ).toBeVisible();

    // ==============================
    // VENDEDOR
    // ==============================

    await page.getByRole('textbox', { name: 'Usuario' })
      .fill('vendedor@avalos.com');

    await page.getByRole('textbox', { name: 'Contraseña' })
      .fill('Vendedor2026!');

    await page.getByRole('button', {
      name: 'Iniciar Sesión'
    }).click();

    // No debe ver Auditoría
    await expect(
      page.getByText('Auditoría')
    ).toHaveCount(0);

    // No debe ver Reportes
    await expect(
      page.getByText('Reportes')
    ).toHaveCount(0);

    // ==============================
    // AUDITORÍA RESTRINGIDA
    // ==============================

    await page.goto('https://localhost:7250/Auditoria/Index');

    await expect(page).toHaveURL(/AccesoDenegado/i);

    // ==============================
    // ADHESIONES EN MORA RESTRINGIDA
    // ==============================

    await page.goto('https://localhost:7250/Adhesiones/EnMora');

    await expect(page).toHaveURL(/AccesoDenegado/i);

  });

});