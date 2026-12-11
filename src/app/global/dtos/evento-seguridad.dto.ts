export interface EventoSeguridadDTO {
    id: string;
    fechahora: string;
    categoria: string;
    tipo: string;
    severidad: string;
    idusuario: number | null;
    usuarioverificado: boolean;
    nombresusuario: string | null;
    apellidosusuario: string | null;
    ciusuario: string | null;
    ciintentado: string | null;
    metodo: string | null;
    ruta: string | null;
    rutapatron: string | null;
    handler: string | null;
    idfuncionalidades: number[] | null;
    funcionalidades: string | null;
    statuscode: number | null;
    ip: string | null;
    useragent: string | null;
    detalle: { [name: string]: any } | null;
}

export interface ResumenEventosSeguridadDTO {
    porTipo: { tipo: string, categoria: string, severidad: string, cantidad: number }[];
    topUsuarios: { idusuario: number, nombresusuario: string | null, apellidosusuario: string | null, ciusuario: string | null, cantidad: number }[];
    topIps: { ip: string, cantidad: number }[];
}
