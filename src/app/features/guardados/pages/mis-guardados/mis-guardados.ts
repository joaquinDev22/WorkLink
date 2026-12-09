import { Component, computed, inject, OnInit, signal } from '@angular/core'
import { Router, RouterLink } from '@angular/router'
import { Guardados, TipoGuardado } from '../../services/guardados'
import { VacanteCard } from '../../../enterprise/vacantes/components/vacante-card/vacante-card'
import { GuardarButton } from '../../../../shared/components/guardar-button/guardar-button'
import { formatMontoMoneda } from '../../../freelance/checkout-mercadopago/models/mercadopago.models'

// RF37: vacantes y proyectos que el candidato guardó para revisar más tarde
@Component({
  imports: [RouterLink, VacanteCard, GuardarButton],
  selector: 'app-mis-guardados',
  templateUrl: './mis-guardados.html'
})
export class MisGuardados implements OnInit {
  protected guardados = inject(Guardados)
  private router = inject(Router)

  readonly pestania = signal<TipoGuardado>('vacantes')
  readonly cargando = signal(true)
  readonly error = signal(false)
  readonly vacantes = computed(() => this.guardados.guardados().vacantes)
  readonly proyectos = computed(() => this.guardados.guardados().proyectos)
  protected readonly monto = formatMontoMoneda

  // La postulación se hace desde el detalle, donde está el formulario con la carta y el CV
  irAVacante(vacanteId: number): void {
    this.router.navigate(['/enterprise/vacante', vacanteId])
  }

  ngOnInit(): void {
    this.guardados.cargar().subscribe({
      next: () => this.cargando.set(false),
      error: () => {
        this.cargando.set(false)
        this.error.set(true)
      }
    })
  }
}
