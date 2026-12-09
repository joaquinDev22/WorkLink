import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { Router, RouterLink } from '@angular/router'
import { catchError, EMPTY, switchMap, timer } from 'rxjs'
import { CentroNotificaciones, NotificacionDTO } from '../../services/centro-notificaciones'
import { tiempoRelativo } from '../../tiempo-relativo'

const INTERVALO_MS = 30_000

// RF35: campana del header con contador de no leídas y las últimas notificaciones
@Component({
  imports: [RouterLink],
  selector: 'app-campana-notificaciones',
  templateUrl: './campana-notificaciones.html'
})
export class CampanaNotificaciones implements OnInit {
  protected centro = inject(CentroNotificaciones)
  private router = inject(Router)
  private destroyRef = inject(DestroyRef)

  readonly abierto = signal(false)
  protected readonly hace = tiempoRelativo

  ngOnInit(): void {
    // Consulta liviana periódica del contador; la lista completa se pide solo al abrir el panel
    timer(0, INTERVALO_MS)
      .pipe(
        switchMap(() => this.centro.actualizarContador().pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe()
  }

  alternar(): void {
    this.abierto.update((v) => !v)
    if (this.abierto()) this.centro.cargar(8).subscribe({ error: () => {} })
  }

  cerrar(): void {
    this.abierto.set(false)
  }

  abrir(n: NotificacionDTO): void {
    this.cerrar()
    if (!n.leida) this.centro.marcarLeida(n).subscribe({ error: () => {} })
    if (n.enlace) this.router.navigateByUrl(n.enlace)
  }

  marcarTodas(): void {
    this.centro.marcarTodasLeidas().subscribe({ error: () => {} })
  }
}
