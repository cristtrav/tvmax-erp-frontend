export type EstadoInutilizacion = 'DETECTADO' | 'COMUNICADO' | 'RECHAZADO' | 'DESCARTADO';

/** Rango de numeración a inutilizar ante SIFEN (backend: facturacion.dte_inutilizacion). */
export interface InutilizacionDTO {
    id: number;
    idtalonario: number;
    tipoDocumento: string;
    nroTimbrado: number;
    codEstablecimiento: number;
    codPuntoEmision: number;
    nroDesde: number;
    nroHasta: number;
    motivo: string;
    estado: EstadoInutilizacion;
    fechaHoraDeteccion: string;
    idusuarioDeteccion: number | null;
    ideventoSifen: string | null;
    fechaHoraEnvio: string | null;
    idusuarioEnvio: number | null;
    observacion: string | null;
}

export interface ResultadoComunicacionDTO {
    inutilizacion: InutilizacionDTO;
    aprobado: boolean;
    mensaje: string;
    /** Rangos registrados en reemplazo cuando el rango tenía números ya usados. */
    nuevos: InutilizacionDTO[];
}

export interface ResumenTalonarioInutilizacionDTO {
    idtalonario: number;
    tipoDocumento: string;
    nroTimbrado: number;
    codEstablecimiento: number;
    codPuntoEmision: number;
    rangosPendientes: number;
    numerosPendientes: number;
    rangosTotal: number;
}
