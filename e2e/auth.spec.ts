import { test, expect } from '@playwright/test'

test.describe('Аутентификация', () => {
  test('должен зарегистрировать нового пользователя', async ({ page }) => {
    await page.goto('/auth/register')
    
    await page.fill('input[name="name"]', 'Test User')
    await page.fill('input[name="email"]', `test${Date.now()}@example.com`)
    await page.fill('input[name="password"]', 'password123')
    await page.fill('input[name="confirmPassword"]', 'password123')
    
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=Вход в систему')).toBeVisible()
  })

  test('должен войти существующему пользователю', async ({ page }) => {
    await page.goto('/auth/login')
    
    await page.fill('input[name="email"]', 'maksim@test.com')
    await page.fill('input[name="password"]', 'test1234')
    
    await page.click('button[type="submit"]')
    
    await expect(page).toHaveURL('/')
    await expect(page.locator('text=Выйти')).toBeVisible()
  })

  test('должен показать ошибку при неверных учетных данных', async ({ page }) => {
    await page.goto('/auth/login')
    
    await page.fill('input[name="email"]', 'wrong@example.com')
    await page.fill('input[name="password"]', 'wrongpassword')
    
    await page.click('button[type="submit"]')
    
    await expect(page.locator('text=Неверный email или пароль')).toBeVisible()
  })
})