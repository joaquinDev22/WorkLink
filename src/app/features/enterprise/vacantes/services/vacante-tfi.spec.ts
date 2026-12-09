import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { environment } from '../../../../../environments/environment'
import { VacanteService } from './vacante'

const API = `${environment.apiUrl}/vacantes`

describe('VacanteService - requisitos TFI', () => {
  let servicio: VacanteService
  let http: HttpTestingController

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] })
    servicio = TestBed.inject(VacanteService)
    http = TestBed.inject(HttpTestingController)
  })

  afterEach(() => http.verify())

  it('RF36: pide las vacantes recomendadas con el límite indicado', () => {
    let resultado: unknown
    servicio.getRecomendadas(4).subscribe((r) => (resultado = r))
    const req = http.expectOne((r) => r.url === `${API}/recomendadas`)
    expect(req.request.params.get('limite')).toBe('4')
    const data = [{ vacante: { vacanteId: 1 }, porcentajeMatch: 80, habilidadesCoincidentes: ['Java'], habilidadesFaltantes: [] }]
    req.flush(data)
    expect(resultado).toEqual(data)
  })

  it('RF38: descarga el CSV de postulantes como archivo (blob)', () => {
    let blob: Blob | undefined
    servicio.exportarPostulantesCsv(12).subscribe((b) => (blob = b))
    const req = http.expectOne(`${API}/12/postulaciones/export`)
    expect(req.request.responseType).toBe('blob')
    req.flush(new Blob(['Candidato;Email\r\n'], { type: 'text/csv' }))
    expect(blob?.size).toBeGreaterThan(0)
  })
})
