import { describe, expect, it } from 'vitest'
import { tiempoRelativo } from './tiempo-relativo'

describe('tiempoRelativo (RF35)', () => {
  const ahora = new Date('2026-12-09T12:00:00')

  it('muestra minutos, horas y días', () => {
    expect(tiempoRelativo('2026-12-09T11:59:40', ahora)).toBe('recién')
    expect(tiempoRelativo('2026-12-09T11:55:00', ahora)).toBe('hace 5 min')
    expect(tiempoRelativo('2026-12-09T09:00:00', ahora)).toBe('hace 3 h')
    expect(tiempoRelativo('2026-12-07T12:00:00', ahora)).toBe('hace 2 d')
  })

  it('pasada una semana muestra la fecha, y una fecha inválida no rompe', () => {
    expect(tiempoRelativo('2026-11-01T12:00:00', ahora)).toBe('01/11/2026')
    expect(tiempoRelativo('no-es-fecha', ahora)).toBe('')
  })
})
