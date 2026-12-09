import { inject, Service, signal } from '@angular/core'
import { HttpClient, HttpContext } from '@angular/common/http'
import { Observable, tap } from 'rxjs'
import { environment } from '../../../../environments/environment'
import { SIN_AVISO_GLOBAL } from '../../../core/auth/interceptors/error-interceptor'

export type TipoNotificacionInApp =
  | 'POSTULACION_RECIBIDA'
  | 'ESTADO_POSTULACION'
  | 'ENTREVISTA_AGENDADA'
  | 'PROPUESTA_RECIBIDA'
  | 'PROPUESTA_ACEPTADA'
  | 'PAGO_ACREDITADO'

export interface NotificacionDTO {
  id: number
  tipo: TipoNotificacionInApp
  titulo: string
  mensaje: string
  enlace: string | null
  leida: boolean
  fechaCreacion: string
}

// RF35: centro de notificaciones in-app (persisten en el backend, a diferencia de los avisos de Notificaciones)
@Service()
export class CentroNotificaciones {
  private http = inject(HttpClient)
  readonly API_URL = `${environment.apiUrl}/notificaciones`
  private readonly silencioso = { context: new HttpContext().set(SIN_AVISO_GLOBAL, true) }

  readonly lista = signal<NotificacionDTO[]>([])
  readonly noLeidas = signal(0)

  cargar(limite = 20): Observable<NotificacionDTO[]> {
    return this.http.get<NotificacionDTO[]>(`${this.API_URL}/me`, { params: { limite }, ...this.silencioso })
      .pipe(tap((data) => this.lista.set(data ?? [])))
  }

  actualizarContador(): Observable<{ noLeidas: number }> {
    return this.http.get<{ noLeidas: number }>(`${this.API_URL}/me/no-leidas`, this.silencioso)
      .pipe(tap((r) => this.noLeidas.set(r?.noLeidas ?? 0)))
  }

  marcarLeida(n: NotificacionDTO): Observable<NotificacionDTO> {
    return this.http.patch<NotificacionDTO>(`${this.API_URL}/${n.id}/leida`, {}).pipe(
      tap(() => {
        if (!n.leida) this.noLeidas.update((c) => Math.max(0, c - 1))
        this.lista.update((l) => l.map((x) => (x.id === n.id ? { ...x, leida: true } : x)))
      })
    )
  }

  marcarTodasLeidas(): Observable<{ actualizadas: number }> {
    return this.http.patch<{ actualizadas: number }>(`${this.API_URL}/me/leidas`, {}).pipe(
      tap(() => {
        this.noLeidas.set(0)
        this.lista.update((l) => l.map((x) => ({ ...x, leida: true })))
      })
    )
  }

  limpiar(): void {
    this.lista.set([])
    this.noLeidas.set(0)
  }
}
