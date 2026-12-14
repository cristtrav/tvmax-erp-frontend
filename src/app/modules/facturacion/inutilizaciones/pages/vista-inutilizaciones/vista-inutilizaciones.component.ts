import { HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {
  EstadoInutilizacion,
  InutilizacionDTO,
  ResultadoComunicacionDTO,
  ResumenTalonarioInutilizacionDTO
} from '@dto/facturacion/inutilizacion.dto';
import { InutilizacionesService } from '@services/facturacion/inutilizaciones.service';
import { DTEFileUtilsService } from '@services/sifen-utils/dte-file-utils.service';
import { SesionService } from '@services/sesion.service';
import { Extra } from '@global-utils/extra';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzTableQueryParams } from 'ng-zorro-antd/table';
import { finalize, forkJoin } from 'rxjs';

/** Ids de funcionalidad (backend: Permissions.INUTILIZACIONES). */
const PERMISOS = {
  ESCANEAR: 1511,
  COMUNICAR: 1512,
  DESCARTAR: 1513
};

const ESTADOS_PENDIENTES: EstadoInutilizacion[] = ['DETECTADO', 'RECHAZADO'];

/** Rangos con al menos esta cantidad de números se resaltan para revisarlos antes de comunicar. */
const UMBRAL_RANGO_GRANDE = 50;

@Component({
  selector: 'app-vista-inutilizaciones',
  templateUrl: './vista-inutilizaciones.component.html',
  styleUrls: ['./vista-inutilizaciones.component.scss']
})
export class VistaInutilizacionesComponent implements OnInit {

  readonly estados: { [estado in EstadoInutilizacion]: { etiqueta: string, color: string } } = {
    DETECTADO: { etiqueta: 'Detectado', color: 'orange' },
    COMUNICADO: { etiqueta: 'Comunicado', color: 'green' },
    RECHAZADO: { etiqueta: 'Rechazado', color: 'red' },
    DESCARTADO: { etiqueta: 'Descartado', color: 'default' }
  };
  readonly lstEstados = Object.keys(this.estados) as EstadoInutilizacion[];
  readonly tiposDocumento: { [tipo: string]: string | undefined } = {
    FAC: 'Factura',
    NCR: 'Nota de crédito',
    NDE: 'Nota de débito'
  };
  readonly maxLongitudMotivo = 150;
  readonly umbralRangoGrande = UMBRAL_RANGO_GRANDE;

  lstInutilizaciones: InutilizacionDTO[] = [];
  totalRegistros: number = 0;
  pageIndex: number = 1;
  pageSize: number = 20;
  sortStr: string | null = null;
  tableLoading: boolean = false;

  lstTalonarios: ResumenTalonarioInutilizacionDTO[] = [];
  filtroEstados: EstadoInutilizacion[] = [...ESTADOS_PENDIENTES];
  filtroIdtalonario: number | null = null;

  escaneando: boolean = false;
  mapComunicando = new Map<number, boolean>();
  mapDescargandoXml = new Map<number, boolean>();

  // Modal editar motivo
  modalMotivoVisible: boolean = false;
  inutilizacionMotivo: InutilizacionDTO | null = null;
  motivoEditado: string = '';
  guardandoMotivo: boolean = false;

  // Modal descartar
  modalDescartarVisible: boolean = false;
  inutilizacionDescartar: InutilizacionDTO | null = null;
  observacionDescarte: string = '';
  descartando: boolean = false;

  constructor(
    private inutilizacionesSrv: InutilizacionesService,
    private dteFileUtilsSrv: DTEFileUtilsService,
    private sesionSrv: SesionService,
    private modal: NzModalService,
    private notif: NzNotificationService
  ) { }

  ngOnInit(): void {
    this.cargarTalonarios();
  }

  get puedeEscanear(): boolean { return this.sesionSrv.permisos.has(PERMISOS.ESCANEAR); }
  get puedeComunicar(): boolean { return this.sesionSrv.permisos.has(PERMISOS.COMUNICAR); }
  get puedeDescartar(): boolean { return this.sesionSrv.permisos.has(PERMISOS.DESCARTAR); }

  get talonarioFiltrado(): ResumenTalonarioInutilizacionDTO | null {
    return this.lstTalonarios.find(t => t.idtalonario === this.filtroIdtalonario) ?? null;
  }

  get totalNumerosPendientes(): number {
    return this.lstTalonarios.reduce((acc, t) => acc + t.numerosPendientes, 0);
  }

  get totalRangosPendientes(): number {
    return this.lstTalonarios.reduce((acc, t) => acc + t.rangosPendientes, 0);
  }

  recargar() {
    this.cargarDatos();
    this.cargarTalonarios();
  }

  cargarDatos() {
    this.tableLoading = true;
    const params = this.getHttpQueryParams();
    forkJoin({
      inutilizaciones: this.inutilizacionesSrv.get(params),
      total: this.inutilizacionesSrv.count(params)
    })
    .pipe(finalize(() => this.tableLoading = false))
    .subscribe({
      next: (resp) => {
        this.lstInutilizaciones = resp.inutilizaciones;
        this.totalRegistros = resp.total;
      },
      // HttpUtilsService ya notifica el error
      error: (e) => console.error('Error al cargar inutilizaciones', e)
    });
  }

  cargarTalonarios() {
    this.inutilizacionesSrv.getResumenTalonarios().subscribe({
      next: (talonarios) => this.lstTalonarios = talonarios,
      error: (e) => console.error('Error al cargar resumen de talonarios', e)
    });
  }

  getHttpQueryParams(): HttpParams {
    let params = new HttpParams()
      .append('limit', `${this.pageSize}`)
      .append('offset', `${(this.pageIndex - 1) * this.pageSize}`);
    if (this.sortStr) params = params.append('sort', this.sortStr);
    this.filtroEstados.forEach(e => params = params.append('estado', e));
    if (this.filtroIdtalonario != null) params = params.append('idtalonario', `${this.filtroIdtalonario}`);
    return params;
  }

  onTableQueryParamsChange(p: NzTableQueryParams) {
    this.pageIndex = p.pageIndex;
    this.pageSize = p.pageSize;
    this.sortStr = Extra.buildSortString(p.sort);
    this.cargarDatos();
  }

  onFiltrosChange() {
    this.pageIndex = 1;
    this.cargarDatos();
  }

  filtrarPorTalonario(idtalonario: number) {
    this.filtroIdtalonario = idtalonario;
    this.onFiltrosChange();
  }

  // ----- Escanear -----

  escanear() {
    const talonario = this.talonarioFiltrado;
    this.escaneando = true;
    this.inutilizacionesSrv.escanear(talonario?.idtalonario)
      .pipe(finalize(() => this.escaneando = false))
      .subscribe({
        next: (nuevos) => {
          if (nuevos.length === 0) {
            this.notif.info('<strong>Escaneo finalizado</strong>', 'No se encontraron saltos de numeración nuevos.');
          } else {
            const numeros = nuevos.reduce((acc, n) => acc + this.getCantidad(n), 0);
            this.notif.warning(
              '<strong>Saltos de numeración detectados</strong>',
              `Se registraron ${nuevos.length} rango(s) nuevo(s), ${numeros} número(s) en total. Revíselos antes de comunicarlos a SIFEN.`,
              { nzDuration: 8000 }
            );
            this.filtroEstados = ['DETECTADO'];
          }
          this.pageIndex = 1;
          this.recargar();
        },
        error: (e) => console.error('Error al escanear saltos de numeración', e)
      });
  }

  // ----- Comunicar -----

  confirmarComunicacion(inu: InutilizacionDTO) {
    const cantidad = this.getCantidad(inu);
    const advertenciaGrande = cantidad >= UMBRAL_RANGO_GRANDE
      ? `<p style="color: #d46b08"><b>Atención:</b> el rango tiene ${cantidad} números. Verifique que no correspondan a otro sistema de facturación o a un período anterior.</p>`
      : '';
    this.modal.confirm({
      nzTitle: '¿Comunicar la inutilización a SIFEN?',
      nzContent:
        `<p><b>${this.getSerie(inu)}</b> · ${this.tiposDocumento[inu.tipoDocumento] ?? inu.tipoDocumento} · Timbrado ${inu.nroTimbrado}</p>` +
        `<p>Números <b>${this.formatNro(inu.nroDesde)}</b> al <b>${this.formatNro(inu.nroHasta)}</b> (${cantidad})</p>` +
        `<p>Motivo: ${this.escapeHtml(inu.motivo)}</p>` +
        advertenciaGrande +
        `<p>Una vez aprobada por SIFEN, la inutilización <b>no se puede revertir</b>.</p>`,
      nzOkText: 'Comunicar',
      nzOkDanger: true,
      nzWidth: 520,
      nzOnOk: () => this.comunicar(inu)
    });
  }

  private comunicar(inu: InutilizacionDTO) {
    this.mapComunicando.set(inu.id, true);
    this.inutilizacionesSrv.comunicar(inu.id)
      .pipe(finalize(() => this.mapComunicando.set(inu.id, false)))
      .subscribe({
        next: (resultado) => {
          this.notificarResultado(resultado);
          this.recargar();
        },
        error: (e) => console.error('Error al comunicar inutilización', e)
      });
  }

  private notificarResultado(resultado: ResultadoComunicacionDTO) {
    const rango = `${this.getSerie(resultado.inutilizacion)} ${this.formatNro(resultado.inutilizacion.nroDesde)}-${this.formatNro(resultado.inutilizacion.nroHasta)}`;
    if (resultado.aprobado) {
      this.notif.success('<strong>Inutilización aprobada</strong>', `${rango}: ${resultado.mensaje}`);
    } else if (resultado.nuevos.length > 0 || resultado.inutilizacion.estado === 'DESCARTADO') {
      this.notif.warning('<strong>El rango cambió</strong>', resultado.mensaje, { nzDuration: 0 });
    } else if (resultado.inutilizacion.estado === 'RECHAZADO') {
      this.notif.error('<strong>SIFEN rechazó la inutilización</strong>', `${rango}: ${resultado.mensaje}`, { nzDuration: 0 });
    } else {
      this.notif.warning('<strong>No se pudo comunicar con SIFEN</strong>', `${rango}: ${resultado.mensaje}. Puede reintentarlo.`, { nzDuration: 0 });
    }
  }

  // ----- Editar motivo -----

  abrirModalMotivo(inu: InutilizacionDTO) {
    this.inutilizacionMotivo = inu;
    this.motivoEditado = inu.motivo;
    this.modalMotivoVisible = true;
  }

  cerrarModalMotivo() {
    this.modalMotivoVisible = false;
    this.inutilizacionMotivo = null;
  }

  get motivoValido(): boolean {
    const largo = this.motivoEditado.trim().length;
    return largo >= 5 && largo <= this.maxLongitudMotivo;
  }

  guardarMotivo() {
    if (!this.inutilizacionMotivo || !this.motivoValido) return;
    this.guardandoMotivo = true;
    this.inutilizacionesSrv.editarMotivo(this.inutilizacionMotivo.id, this.motivoEditado.trim())
      .pipe(finalize(() => this.guardandoMotivo = false))
      .subscribe({
        next: () => {
          this.notif.success('<strong>Éxito</strong>', 'Motivo actualizado');
          this.cerrarModalMotivo();
          this.cargarDatos();
        },
        error: (e) => console.error('Error al editar motivo', e)
      });
  }

  // ----- Descartar -----

  abrirModalDescartar(inu: InutilizacionDTO) {
    this.inutilizacionDescartar = inu;
    this.observacionDescarte = '';
    this.modalDescartarVisible = true;
  }

  cerrarModalDescartar() {
    this.modalDescartarVisible = false;
    this.inutilizacionDescartar = null;
  }

  get observacionDescarteValida(): boolean {
    return this.observacionDescarte.trim().length >= 5;
  }

  descartar() {
    if (!this.inutilizacionDescartar || !this.observacionDescarteValida) return;
    this.descartando = true;
    this.inutilizacionesSrv.descartar(this.inutilizacionDescartar.id, this.observacionDescarte.trim())
      .pipe(finalize(() => this.descartando = false))
      .subscribe({
        next: () => {
          this.notif.success('<strong>Éxito</strong>', 'Rango descartado');
          this.cerrarModalDescartar();
          this.recargar();
        },
        error: (e) => console.error('Error al descartar inutilización', e)
      });
  }

  // ----- XML -----

  descargarXml(inu: InutilizacionDTO) {
    this.mapDescargandoXml.set(inu.id, true);
    this.inutilizacionesSrv.getXml(inu.id)
      .pipe(finalize(() => this.mapDescargandoXml.set(inu.id, false)))
      .subscribe({
        next: (xml) => this.dteFileUtilsSrv.downloadDTE(
          xml, `INUTILIZACION-${this.getSerie(inu)}-${this.formatNro(inu.nroDesde)}-${this.formatNro(inu.nroHasta)}.xml`
        ),
        error: (e) => console.error('Error al descargar XML de inutilización', e)
      });
  }

  // ----- Utilidades de vista -----

  esPendiente(inu: InutilizacionDTO): boolean {
    return ESTADOS_PENDIENTES.includes(inu.estado);
  }

  getCantidad(inu: { nroDesde: number, nroHasta: number }): number {
    return Number(inu.nroHasta) - Number(inu.nroDesde) + 1;
  }

  getSerie(t: { codEstablecimiento: number, codPuntoEmision: number }): string {
    return `${`${t.codEstablecimiento}`.padStart(3, '0')}-${`${t.codPuntoEmision}`.padStart(3, '0')}`;
  }

  getEtiquetaTalonario(t: ResumenTalonarioInutilizacionDTO): string {
    return `${this.getSerie(t)} · ${this.tiposDocumento[t.tipoDocumento] ?? t.tipoDocumento} · Timb. ${t.nroTimbrado}`;
  }

  formatNro(nro: number): string {
    return `${nro}`.padStart(7, '0');
  }

  private escapeHtml(texto: string): string {
    return texto.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
  }
}
