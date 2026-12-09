import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { environment } from '../../../../environments/environment'
import { Guardados } from './guardados'

const API = `${environment.apiUrl}/guardados`

// RF37 - Vacantes y proyectos guardados
describe('Guardados (RF37)', () => {
  let servicio: Guardados
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] })
    servicio = TestBed.inject(Guardados)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('Dada una vacante no guardada, cuando se alterna, entonces hace PUT y queda guardada', () => {
    servicio.alternar('vacantes', 7).subscribe()
    const req = http.expectOne(`${API}/vacantes/7`)
    expect(req.request.method).toBe('PUT')
    req.flush(null)
    expect(servicio.estaGuardado('vacantes', 7)).toBe(true)
    expect(servicio.total()).toBe(1)
  })

  it('Dado un proyecto guardado, cuando se alterna, entonces hace DELETE y desaparece de la lista', () => {
    servicio.cargar().subscribe()
    http.expectOne(`${API}/me`).flush({ vacantes: [], proyectos: [{ proyectoId: 3, nombreProyecto: 'App' }] })
    expect(servicio.estaGuardado('proyectos', 3)).toBe(true)

    servicio.alternar('proyectos', 3).subscribe()
    const req = http.expectOne(`${API}/proyectos/3`)
    expect(req.request.method).toBe('DELETE')
    req.flush(null)
    expect(servicio.estaGuardado('proyectos', 3)).toBe(false)
    expect(servicio.guardados().proyectos).toEqual([])
  })

  it('Si el backend rechaza el guardado, entonces el estado local no cambia', () => {
    servicio.alternar('vacantes', 9).subscribe({ error: () => undefined })
    http.expectOne(`${API}/vacantes/9`).flush({ message: 'x' }, { status: 422, statusText: 'x' })
    expect(servicio.estaGuardado('vacantes', 9)).toBe(false)
  })

  it('Cuando se cargan los IDs, entonces marca los guardados de ambos catálogos', () => {
    servicio.cargarIds().subscribe()
    http.expectOne(`${API}/me/ids`).flush({ vacantes: [1, 2], proyectos: [5] })
    expect(servicio.estaGuardado('vacantes', 2)).toBe(true)
    expect(servicio.estaGuardado('proyectos', 5)).toBe(true)
    expect(servicio.estaGuardado('proyectos', 1)).toBe(false)
  })
})
