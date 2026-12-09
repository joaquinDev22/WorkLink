import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { environment } from '../../../../environments/environment'
import { errorInterceptor } from '../../../core/auth/interceptors/error-interceptor'
import { Notificaciones } from '../../../core/services/notificaciones'
import { CentroNotificaciones, NotificacionDTO } from './centro-notificaciones'

const API = `${environment.apiUrl}/notificaciones`
const nueva = (id: number, leida = false): NotificacionDTO => ({
  id, tipo: 'POSTULACION_RECIBIDA', titulo: 'Nueva postulación', mensaje: 'x', enlace: '/enterprise/dashboard',
  leida, fechaCreacion: '2026-12-09T10:00:00'
})

// RF35 - Centro de notificaciones in-app
describe('CentroNotificaciones (RF35)', () => {
  let centro: CentroNotificaciones
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([errorInterceptor])), provideHttpClientTesting()]
    })
    centro = TestBed.inject(CentroNotificaciones)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('Dado un usuario con avisos, cuando se consulta el contador, entonces guarda la cantidad de no leídas', () => {
    centro.actualizarContador().subscribe()
    http.expectOne(`${API}/me/no-leidas`).flush({ noLeidas: 3 })
    expect(centro.noLeidas()).toBe(3)
  })

  it('Cuando se carga la lista, entonces pide el límite indicado y la guarda', () => {
    centro.cargar(8).subscribe()
    const req = http.expectOne((r) => r.url === `${API}/me`)
    expect(req.request.params.get('limite')).toBe('8')
    req.flush([nueva(1), nueva(2, true)])
    expect(centro.lista().length).toBe(2)
  })

  it('Dada una notificación sin leer, cuando se marca leída, entonces baja el contador y queda marcada', () => {
    centro.noLeidas.set(2)
    centro.lista.set([nueva(1), nueva(2)])
    centro.marcarLeida(nueva(1)).subscribe()
    const req = http.expectOne(`${API}/1/leida`)
    expect(req.request.method).toBe('PATCH')
    req.flush({ ...nueva(1), leida: true })
    expect(centro.noLeidas()).toBe(1)
    expect(centro.lista().find((n) => n.id === 1)?.leida).toBe(true)
  })

  it('Cuando se marcan todas como leídas, entonces el contador queda en 0', () => {
    centro.noLeidas.set(5)
    centro.lista.set([nueva(1), nueva(2)])
    centro.marcarTodasLeidas().subscribe()
    http.expectOne(`${API}/me/leidas`).flush({ actualizadas: 2 })
    expect(centro.noLeidas()).toBe(0)
    expect(centro.lista().every((n) => n.leida)).toBe(true)
  })

  it('Dado que el servidor no responde, cuando falla el polling del contador, entonces no muestra un aviso global', () => {
    centro.actualizarContador().subscribe({ error: () => undefined })
    http.expectOne(`${API}/me/no-leidas`).flush(null, { status: 500, statusText: 'x' })
    expect(TestBed.inject(Notificaciones).actual()).toBeNull()
  })

  it('Una acción del usuario que falla sí muestra el aviso global', () => {
    TestBed.inject(HttpClient).patch(`${API}/9/leida`, {}).subscribe({ error: () => undefined })
    http.expectOne(`${API}/9/leida`).flush(null, { status: 500, statusText: 'x' })
    expect(TestBed.inject(Notificaciones).actual()).not.toBeNull()
  })
})
