import { describe, it, expect, vi } from 'vitest'

describe('Authentication', () => {
  it('should validate email format', () => {
    const validEmail = 'test@example.com'
    const invalidEmail = 'invalid-email'
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    
    expect(emailRegex.test(validEmail)).toBe(true)
    expect(emailRegex.test(invalidEmail)).toBe(false)
  })

  it('should validate password length', () => {
    const validPassword = 'password123'
    const invalidPassword = '123'
    
    expect(validPassword.length).toBeGreaterThanOrEqual(6)
    expect(invalidPassword.length).toBeLessThan(6)
  })
})