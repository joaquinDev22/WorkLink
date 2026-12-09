import { computed, inject, Service, signal } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { Observable, tap } from 'rxjs'
import { environment } from '../../../../environments/environment'
import { Auth } from '../../../core/auth/services/auth'
import { VacanteResponseDTO } from '../../enterprise/vacantes/models/vacante.models'
import { ProyectoResponseDTO } from '../../freelance/proyecto-gestion/models/proyecto.models'

export type TipoGuardado = 'vacantes' | 'proyectos'

export interface GuardadosDTO {
  vacantes: VacanteResponseDTO[]
  proyectos: ProyectoResponseDTO[]
}

// RF37: vacantes y proyectos guardados por el candidato (postulante o freelancer)
@Service()
export class Guardados {
  private http = inject(HttpClient)
  private auth = inject(Auth)
  private idsDeUsuario: string | null = null
  readonly API_URL = `${environment.apiUrl}/guardados`

  private readonly ids = signal<Record<TipoGuardado, number[]>>({ vacantes: [], proyectos: [] })
  readonly guardados = signal<GuardadosDTO>({ vacantes: [], proyectos: [] })
  readonly total = computed(() => this.ids().vacantes.length + this.ids().proyectos.length)

  estaGuardado(tipo: TipoGuardado, id: number): boolean {
    return this.ids()[tipo].includes(id)
  }

  // Carga los IDs una vez por usuario: los marcadores de todas las tarjetas comparten esta única consulta
  asegurarIds(): void {
    const usuario = this.auth.session()?.nombreUsuario ?? null
    if (!usuario || usuario === this.idsDeUsuario) return
    this.idsDeUsuario = usuario
    this.ids.set({ vacantes: [], proyectos: [] })
    this.cargarIds().subscribe({ error: () => (this.idsDeUsuario = null) })
  }

  cargarIds(): Observable<Record<TipoGuardado, number[]>> {
    return this.http.get<Record<TipoGuardado, number[]>>(`${this.API_URL}/me/ids`)
      .pipe(tap((r) => this.ids.set({ vacantes: r?.vacantes ?? [], proyectos: r?.proyectos ?? [] })))
  }

  cargar(): Observable<GuardadosDTO> {
    return this.http.get<GuardadosDTO>(`${this.API_URL}/me`).pipe(
      tap((r) => {
        this.guardados.set({ vacantes: r?.vacantes ?? [], proyectos: r?.proyectos ?? [] })
        this.ids.set({
          vacantes: this.guardados().vacantes.map((v) => v.vacanteId),
          proyectos: this.guardados().proyectos.map((p) => p.proyectoId)
        })
      })
    )
  }

  // Guarda o quita según el estado actual; el backend es idempotente en ambos sentidos
  alternar(tipo: TipoGuardado, id: number): Observable<void> {
    const guardar = !this.estaGuardado(tipo, id)
    const url = `${this.API_URL}/${tipo}/${id}`
    const peticion = guardar ? this.http.put<void>(url, {}) : this.http.delete<void>(url)
    return peticion.pipe(
      tap(() => {
        this.ids.update((actual) => ({
          ...actual,
          [tipo]: guardar ? [...actual[tipo], id] : actual[tipo].filter((x) => x !== id)
        }))
        if (!guardar) {
          this.guardados.update((g) =>
            tipo === 'vacantes'
              ? { ...g, vacantes: g.vacantes.filter((v) => v.vacanteId !== id) }
              : { ...g, proyectos: g.proyectos.filter((p) => p.proyectoId !== id) }
          )
        }
      })
    )
  }
}
