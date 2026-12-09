import { Component, computed, inject, input, signal } from '@angular/core'
import { Auth } from '../../../core/auth/services/auth'
import { Guardados, TipoGuardado } from '../../../features/guardados/services/guardados'

// RF37: marcador para guardar una vacante o un proyecto. Solo lo ven los candidatos (postulante / freelancer)
@Component({
  selector: 'app-guardar-button',
  template: `
    @if (visible()) {
      <button
        type="button"
        (click)="alternar($event)"
        [disabled]="enCurso()"
        [attr.aria-pressed]="guardado()"
        [attr.aria-label]="guardado() ? 'Quitar de guardados' : 'Guardar para después'"
        [title]="guardado() ? 'Quitar de guardados' : 'Guardar para después'"
        class="btn-tactile-icon w-9 h-9 rounded-xl inline-flex items-center justify-center transition-colors disabled:opacity-60"
        [class.text-amber-500]="guardado()"
        [class.text-slate-400]="!guardado()">
        <svg class="w-4 h-4" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"
             [attr.fill]="guardado() ? 'currentColor' : 'none'" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      </button>
    }
  `
})
export class GuardarButton {
  private auth = inject(Auth)
  private guardados = inject(Guardados)

  tipo = input.required<TipoGuardado>()
  itemId = input.required<number>()

  readonly enCurso = signal(false)
  readonly visible = computed(() => {
    const rol = this.auth.session()?.rol
    return rol === 'POSTULANTE' || rol === 'FREELANCER'
  })
  readonly guardado = computed(() => this.guardados.estaGuardado(this.tipo(), this.itemId()))

  constructor() {
    if (this.visible()) this.guardados.asegurarIds()
  }

  alternar(event: Event): void {
    event.stopPropagation()
    event.preventDefault()
    this.enCurso.set(true)
    this.guardados.alternar(this.tipo(), this.itemId()).subscribe({
      next: () => this.enCurso.set(false),
      error: () => this.enCurso.set(false)   // el errorInterceptor muestra el motivo
    })
  }
}
