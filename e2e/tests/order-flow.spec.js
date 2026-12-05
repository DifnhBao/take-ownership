import { test, expect } from '@playwright/test';

test.describe('Order Flow', () => {
  test.beforeEach(async ({ request, page }) => {
    // Reset database before each test
    const reset = await request.post('http://localhost:8000/api/admin/seed');
    expect(reset.ok()).toBeTruthy();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('complete purchase flow', async ({ page }) => {
    // Home page shows products
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(10, { timeout: 10000 });

    // Click first available product (not sold out)
    const availableProduct = page.locator('[data-testid="product-card"]').filter({ hasNotText: 'Sold out' }).first();
    await availableProduct.click();

    // Product page
    await expect(page).toHaveURL(/\/product\/d\d+/);
    await expect(page.locator('[data-testid="product-name"]')).toBeVisible();

    // Add to cart
    await page.locator('[data-testid="add-to-cart"]').click();

    // Navigates to cart page automatically
    await expect(page).toHaveURL('/cart');

    // Cart shows item
    await expect(page.locator('[data-testid="cart-item"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1');

    // Proceed to checkout
    await page.locator('[data-testid="checkout-button"]').click();
    await expect(page).toHaveURL('/checkout');

    // Fill customer form
    await page.locator('[name="name"]').fill('Nguyen Van A');
    await page.locator('[name="phone"]').fill('0901234567');
    await page.locator('[name="email"]').fill('test@example.com');
    await page.locator('[name="address"]').fill('123 Test Street, Hanoi');

    // Place order
    await page.locator('[data-testid="place-order"]').click();

    // Confirmation page
    await expect(page).toHaveURL(/\/confirmation/);
    await expect(page.locator('[data-testid="order-code"]')).toBeVisible();

    // Order code format
    const orderCode = await page.locator('[data-testid="order-code"]').textContent();
    expect(orderCode).toMatch(/TO-[A-F0-9]{8}/);

    // Total displayed
    await expect(page.locator('[data-testid="order-total"]')).toBeVisible();
    await expect(page.locator('[data-testid="cart-count"]')).toHaveText('0');
  });
});
