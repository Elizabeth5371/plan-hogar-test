import { test, expect } from '@playwright/test';

test.describe('CP-008: Acceso sin sesión', () => {

  test('las páginas privadas redirigen al login y las públicas son accesibles', async ({ page }) => {

    const paginasPrivadas = [
      'https://localhost:7250/Home/Dashboard',
      'https://localhost:7250/Clientes/Index',
      'https://localhost:7250/Circulos/Index',
      'https://localhost:7250/Sorteos/Index',
      'https://localhost:7250/Adhesiones/EnMora'
    ];

    for (const url of paginasPrivadas) {
      await page.goto(url);

      await expect(
        page.getByRole('button', { name: 'Iniciar Sesión' })
      ).toBeVisible();
    }

    // Página pública de privacidad
    await page.goto('https://localhost:7250/Home/Privacidad');

    await expect(page).toHaveURL(/Privacidad/i);

    // Recuperación de contraseña
    await page.goto('https://localhost:7250/');

    await page.getByRole('link', {
      name: '¿Olvidaste tu contraseña?'
    }).click();

   await expect(page.url()).toContain('OlvideContrasena');
  });

});