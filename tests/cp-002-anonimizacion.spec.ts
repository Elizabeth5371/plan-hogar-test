import { test, expect } from '@playwright/test';

const BASE_URL = process.env.APP_URL || 'https://localhost:7250';

test.describe('CP-002: Anonimización de datos en baja de cliente', () => {
  test('anonimiza los datos del cliente y lo oculta del listado', async ({ page }) => {
    const sufijo = `${Date.now().toString().slice(-6)}${test.info().parallelIndex}`;
    const dniUnico = `30${sufijo}`;
    const apellidoOriginal = `FernandezTest${sufijo}`;
    const nombreOriginal = 'Cliente Baja';

    // --- Login ---
    await page.goto(`${BASE_URL}/`);
    await page.getByRole('textbox', { name: 'Usuario' }).fill('admin@avalos.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('Admin123');
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click();
    await expect(page).toHaveURL(/.*dashboard/i);

    // --- Crear un cliente conocido para después darlo de baja ---
    await page.goto(`${BASE_URL}/Clientes/Nuevo`);
    await page.locator('#Apellido').fill(apellidoOriginal);
    await page.locator('#Nombre').fill(nombreOriginal);
    await page.locator('#Dni').fill(dniUnico);
    await page.locator('#Telefono').fill('3834123456');
    await page.locator('#Email').fill('cliente.baja@example.com');
    await page.locator('#Calle').fill('Av. Siempre Viva');
    await page.locator('#Numero').fill('742');
    await Promise.all([
      page.waitForResponse(res => res.url().includes('/Clientes/GetLocalidades') && res.status() === 200),
      page.locator('#ddlProvincia').selectOption({ label: 'Catamarca' }),
    ]);
    await page.locator('#ddlLocalidad').selectOption({ label: 'San Fernando del Valle de Catamarca' });
    await page.locator('#ConsentimientoDatos').check();
    await page.locator('button[type="submit"]', { hasText: 'Guardar' }).click();
    await expect(page).toHaveURL(/.*Clientes\/Index/i);

    // --- Ubicar la fila del cliente recién creado y extraer su id desde el link "Eliminar" ---
    const fila = page.locator('tr', { hasText: dniUnico });
    await expect(fila).toBeVisible();
    const linkEliminar = fila.getByRole('link', { name: 'Eliminar' });
    const href = await linkEliminar.getAttribute('href');
    const idCliente = href!.split('/').pop();

    // --- Ir a la pantalla de confirmación y verificar que muestra los datos correctos ---
    await linkEliminar.click();
    await expect(page).toHaveURL(new RegExp(`.*Clientes/Eliminar/${idCliente}$`));
    await expect(page.locator('dd').nth(0)).toHaveText(apellidoOriginal);
    await expect(page.locator('dd').nth(1)).toHaveText(nombreOriginal);
    await expect(page.locator('dd').nth(2)).toHaveText(dniUnico);

    // --- Confirmar la baja y esperar redirección al listado ---
    await page.getByRole('button', { name: 'Sí, eliminar' }).click();
    await expect(page).toHaveURL(/.*Clientes\/Index/i, { timeout: 10_000 });

    // --- El cliente ya no debe aparecer en el listado (Index filtra Anonimizado = true) ---
    await expect(page.locator('tr', { hasText: dniUnico })).toHaveCount(0, { timeout: 10_000 });

    const tablaClientes = page.locator('table').first();
    await expect(tablaClientes).not.toContainText(dniUnico);
    await expect(tablaClientes).not.toContainText(apellidoOriginal, { timeout: 10_000 });

    // --- Verificar que los datos se sobreescribieron realmente en la base ---
    await page.goto(`${BASE_URL}/Clientes/Editar/${idCliente}`);
    await expect(page.locator('#Apellido')).toHaveValue('');
    await expect(page.locator('#Nombre')).toHaveValue('DATO ELIMINADO');
    await expect(page.locator('#Dni')).toHaveValue(`ANON-${idCliente}`);
  });
});