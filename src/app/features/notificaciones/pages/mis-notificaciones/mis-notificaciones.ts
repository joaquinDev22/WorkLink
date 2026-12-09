import { Component, inject, OnInit, signal } from '@angular/core'
import { Router } from '@angular/router'
import { CentroNotificaciones, NotificacionDTO } from '../../services/centro-notificaciones'
import { tiempoRelativo } from '../../tiempo-relativo'

// RF35: historial de notificaciones del usuario
@Component({
  selector: 'app-mis-notificaciones',
  templateUrl: './mis-notificaciones.html'
})
export class MisNotificaciones implements OnInit {
  protected centro = inject(CentroNotificaciones)
  private router = inject(Router)

  readonly cargando = signal(true)
  protected readonly hace = tiempoRelativo

  ngOnInit(): void {
    this.centro.cargar(100).subscribe({ next: () => this.cargando.set(false), error: () => this.cargando.set(false) })
    this.centro.actualizarContador().subscribe({ error: () => {} })
  }

  abrir(n: NotificacionDTO): void {
    if (!n.leida) this.centro.marcarLeida(n).subscribe({ error: () => {} })
    if (n.enlace) this.router.navigateByUrl(n.enlace)
  }

  marcarTodas(): void {
    this.centro.marcarTodasLeidas().subscribe({ error: () => {} })
  }
}
