import { test, expect } from '@playwright/test'

test.describe('Функционал управления турнирами', () => {
  test.beforeEach(async ({ page }) => {
    // Выполняем вход перед каждым тестом
    await page.goto('/auth/login')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/')
  })

  test('создание нового турнира', async ({ page }) => {
    await page.click('text=Создать турнир')
    
    await page.fill('input[name="name"]', 'E2E Тестовый Турнир')
    await page.fill('textarea[name="description"]', 'Турнир созданный автоматическим тестом')
    await page.selectOption('select[name="roundsCount"]', '5')
    
    await page.click('button[type="submit"]')
    
    await expect(page).toHaveURL(/\/tournaments\/.*/)
    await expect(page.locator('h1')).toContainText('E2E Тестовый Турнир')
  })

  test('добавление участников в турнир', async ({ page }) => {
    // Создаем новый турнир
    await page.goto('/tournaments/new')
    await page.fill('input[name="name"]', 'Тестовый Турнир с Участниками')
    await page.click('button[type="submit"]')
    
    // Добавляем участников
    await page.click('text=Участники')
    
    await page.fill('input[name="firstName"]', 'Алиса')
    await page.fill('input[name="lastName"]', 'Смит')
    await page.fill('input[name="rating"]', '1600')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)
    
    await page.fill('input[name="firstName"]', 'Боб')
    await page.fill('input[name="lastName"]', 'Джонсон')
    await page.fill('input[name="rating"]', '1550')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)
    
    await expect(page.locator('text=Алиса')).toBeVisible()
    await expect(page.locator('text=Боб')).toBeVisible()
    
  })

  test('создание туров и ввод результатов матчей', async ({ page }) => {
    // Создаем турнир и добавляем участников
    await page.goto('/tournaments/new')
    await page.fill('input[name="name"]', 'Тестовый Турнир с Результатами')
    await page.click('button[type="submit"]')
    
    // Добавляем участников
    await page.click('text=Участники')
    await page.fill('input[name="firstName"]', 'Игрок1')
    await page.fill('input[name="lastName"]', 'Тестовый')
    await page.fill('input[name="rating"]', '1600')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)
    
    await page.fill('input[name="firstName"]', 'Игрок2')
    await page.fill('input[name="lastName"]', 'Тестовый')
    await page.fill('input[name="rating"]', '1550')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)

    await page.fill('input[name="firstName"]', 'Игрок3')
    await page.fill('input[name="lastName"]', 'Тестовый')
    await page.fill('input[name="rating"]', '1500')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)

    await page.fill('input[name="firstName"]', 'Игрок4')
    await page.fill('input[name="lastName"]', 'Тестовый')
    await page.fill('input[name="rating"]', '1450')
    await page.click('button:has-text("Добавить")')
    await page.waitForTimeout(2000)
    
    await page.click('button:has-text("Назад к турниру")')
    await expect(page.locator('text=Туры')).toBeVisible()
    await page.waitForTimeout(2000)

    // Создаем первый тур
    await page.click('text=Туры')
    await page.click('button:has-text("Создать первый тур")')
    
    await expect(page.locator('text=Тур 1')).toBeVisible()
    
    // Вводим результат матча
    await page.click('button:has-text("Показать пары")')
    await page.click('button:has-text("1-0")')
    await page.click('button:has-text("0-1")')
    
    // Завершаем тур
    await page.click('button:has-text("Завершить тур")')
    await expect(page.locator('text=Завершен')).toBeVisible()

    // Удаляем турнир
    await page.click('button:has-text("Назад к турниру")')
    await page.click('button:has-text("Удалить")')
  })
})