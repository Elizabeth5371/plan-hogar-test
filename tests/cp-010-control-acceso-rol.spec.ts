import { test, expect } from '@playwright/test';

const BASE_URL = process.env.APP_URL || 'https://localhost:7250';

test.describe('CP-010: Control de acceso por rol', () => {
  test('solo administrador accede a Auditoría y Adhesiones en Mora', async ({ page }) => {
    // ==============================
    // ADMINISTRADOR
    // ==============================
    await page.goto(`${BASE_URL}/`);
    await page.getByRole('textbox', { name: 'Usuario' }).fill('admin@avalos.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('Admin123');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click();

    // Auditoría
    await page.goto(`${BASE_URL}/Auditoria/Index`);
    await expect(page).toHaveURL(/Auditoria/i);

    // Adhesiones en Mora
    await page.goto(`${BASE_URL}/Adhesiones/EnMora`);
    await expect(page).toHaveURL(/EnMora/i);

    // ==============================
    // CERRAR SESIÓN
    // ==============================
    await page.goto(`${BASE_URL}/Home/Logout`);
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeVisible();

    // ==============================
    // VENDEDOR
    // ==============================
    await page.getByRole('textbox', { name: 'Usuario' }).fill('vendedor@avalos.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('Vendedor2026!');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click();

    // No debe ver Auditoría ni Reportes en el menú/vista
    await expect(page.getByText('Auditoría')).toHaveCount(0);
    await expect(page.getByText('Reportes')).toHaveCount(0);

    // ==============================
    // AUDITORÍA RESTRINGIDA
    // ==============================
    await page.goto(`${BASE_URL}/Auditoria/Index`);
    await expect(page).toHaveURL(/(AccesoDenegado|AccessDenied|Home\/Login)/i);

    // ==============================
    // ADHESIONES EN MORA RESTRINGIDA
    // ==============================
    await page.goto(`${BASE_URL}/Adhesiones/EnMora`);
    await expect(page).toHaveURL(/(AccesoDenegado|AccessDenied|Home\/Login)/i);
  });
});