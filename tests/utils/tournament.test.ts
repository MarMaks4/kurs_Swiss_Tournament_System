import { describe, it, expect } from 'vitest'

describe('Турнирные расчеты', () => {
  it('должен корректно рассчитывать коэффициент Бухгольца', () => {
    const opponentsPoints = [3, 2.5, 4, 1.5]
    const buchholz = opponentsPoints.reduce((sum, points) => sum + points, 0)
    
    expect(buchholz).toBe(11)
  })

  it('должен сортировать участников по очкам и Бухгольцу', () => {
    interface Participant {
      name: string
      points: number
      buchholz: number
    }

    const participants: Participant[] = [
      { name: 'A', points: 3, buchholz: 10 },
      { name: 'B', points: 3, buchholz: 12 },
      { name: 'C', points: 2.5, buchholz: 9 },
    ]

    const sorted = [...participants].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      return b.buchholz - a.buchholz
    })

    // Проверяем что массив не пустой и элементы существуют
    expect(sorted).toHaveLength(3)
    expect(sorted[0]?.name).toBe('B')
    expect(sorted[1]?.name).toBe('A')
    expect(sorted[2]?.name).toBe('C')
  })

  it('должен корректно обрабатывать участников с одинаковыми очками', () => {
    interface Participant {
      name: string
      points: number
      buchholz: number
    }

    const participants: Participant[] = [
      { name: 'X', points: 4, buchholz: 15 },
      { name: 'Y', points: 4, buchholz: 18 },
      { name: 'Z', points: 4, buchholz: 15 },
    ]

    const sorted = [...participants].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      return b.buchholz - a.buchholz
    })

    expect(sorted).toHaveLength(3)
    expect(sorted[0]?.name).toBe('Y') // Самый высокий Бухгольц
    expect(sorted[1]?.name).toBe('X') // Второй по Бухгольцу (или Z)
    expect(sorted[2]?.name).toBe('Z') // Третий по Бухгольцу (или X)
  })

  it('должен корректно сортировать при разных очках', () => {
    interface Participant {
      name: string
      points: number
      buchholz: number
    }

    const participants: Participant[] = [
      { name: 'P1', points: 5, buchholz: 20 },
      { name: 'P2', points: 3.5, buchholz: 25 },
      { name: 'P3', points: 5, buchholz: 18 },
    ]

    const sorted = [...participants].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      return b.buchholz - a.buchholz
    })

    expect(sorted).toHaveLength(3)
    expect(sorted[0]?.points).toBe(5) // Первые два имеют по 5 очков
    expect(sorted[1]?.points).toBe(5)
    expect(sorted[2]?.points).toBe(3.5) // Последний имеет меньше очков
    expect(sorted[0]?.buchholz).toBe(20) // P1 с более высоким Бухгольцем
    expect(sorted[1]?.buchholz).toBe(18) // P3 с более низким Бухгольцем
  })
})