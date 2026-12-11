export interface EtiquetaEvento {
    etiqueta: string;
    descripcion: string;
}

/** Textos en español para los códigos de TipoEventoSeguridad del backend. */
export const TIPOS_EVENTO_SEGURIDAD: { [tipo: string]: EtiquetaEvento | undefined } = {
    LOGIN_USUARIO_INEXISTENTE: { etiqueta: 'Login: usuario inexistente', descripcion: 'Se intentó iniciar sesión con un documento que no corresponde a ningún usuario.' },
    LOGIN_USUARIO_SIN_ACCESO: { etiqueta: 'Login: usuario sin acceso', descripcion: 'El usuario existe pero está eliminado o no tiene acceso al sistema.' },
    LOGIN_PASSWORD_INCORRECTO: { etiqueta: 'Login: contraseña incorrecta', descripcion: 'El documento es válido pero la contraseña no coincide.' },
    ACCESS_TOKEN_AUSENTE: { etiqueta: 'Sin token de acceso', descripcion: 'Se consultó un recurso protegido sin enviar el token de acceso.' },
    ACCESS_TOKEN_EXPIRADO: { etiqueta: 'Token de acceso expirado', descripcion: 'Se consultó un recurso con un token de acceso vencido.' },
    ACCESS_TOKEN_INVALIDO: { etiqueta: 'Token de acceso inválido', descripcion: 'El token de acceso tiene firma inválida o formato incorrecto (posible manipulación).' },
    REFRESH_TOKEN_EXPIRADO: { etiqueta: 'Token de refresco expirado', descripcion: 'Se intentó renovar la sesión con un token de refresco vencido.' },
    REFRESH_TOKEN_INVALIDO: { etiqueta: 'Token de refresco inválido', descripcion: 'El token de refresco tiene firma inválida o formato incorrecto (posible manipulación).' },
    REFRESH_TOKEN_REVOCADO: { etiqueta: 'Token de refresco revocado', descripcion: 'El token de refresco es válido pero la sesión fue cerrada (posible reutilización).' },
    ACCESO_DENEGADO: { etiqueta: 'Acceso denegado', descripcion: 'El usuario no tiene permisos para el recurso que intentó usar.' },
};

export const CATEGORIAS_EVENTO_SEGURIDAD: { [categoria: string]: { etiqueta: string, color: string } | undefined } = {
    AUTENTICACION: { etiqueta: 'Autenticación', color: 'blue' },
    AUTORIZACION: { etiqueta: 'Autorización', color: 'purple' },
};

export const SEVERIDADES_EVENTO_SEGURIDAD: { [severidad: string]: { etiqueta: string, color: string } | undefined } = {
    INFO: { etiqueta: 'Info', color: 'default' },
    ADVERTENCIA: { etiqueta: 'Advertencia', color: 'orange' },
    CRITICO: { etiqueta: 'Crítico', color: 'red' },
};

export const ACCIONES_METODO_HTTP: { [metodo: string]: string | undefined } = {
    GET: 'Consultar',
    POST: 'Registrar',
    PUT: 'Editar',
    PATCH: 'Editar',
    DELETE: 'Eliminar',
};
