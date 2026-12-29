import { computeHuellaAlta, computeHuellaAnulacion } from './huella.js'
import type {
  DesgloseItem,
  Encadenamiento,
  IDFactura,
  ImporteRectificacion,
  Persona,
  RegistroAlta,
  RegistroAnulacion,
  SistemaInformatico,
  TipoFactura,
} from './types.js'

// Helper de alto nivel: construye un RegistroAlta relleno y sellado.
// El llamante solo aporta los campos de negocio; los técnicos (IDVersion,
// TipoHuella, fechas, Encadenamiento, Huella) los fija crearAlta.

/** Campos de negocio de un alta. Los técnicos los rellena crearAlta. */
export interface NuevaAlta {
  // --- obligatorios ---
  IDEmisorFactura: string
  NumSerieFactura: string
  NombreRazonEmisor: string
  DescripcionOperacion: string
  Desglose: DesgloseItem[]
  CuotaTotal: string
  ImporteTotal: string
  SistemaInformatico: SistemaInformatico
  // --- opcionales con defecto ---
  /** Por defecto: hoy en hora peninsular, dd-mm-yyyy. */
  FechaExpedicionFactura?: string
  /** Por defecto: 'F1'. */
  TipoFactura?: TipoFactura
  Destinatarios?: Persona[]
  /** ISO 8601 con huso. Por defecto: new Date().toISOString(). */
  FechaHoraHusoGenRegistro?: string
  /** Por defecto: { PrimerRegistro: 'S' }. */
  Encadenamiento?: Encadenamiento
  // --- rectificativa ---
  TipoRectificativa?: 'S' | 'I'
  FacturasRectificadas?: IDFactura[]
  FacturasSustituidas?: IDFactura[]
  ImporteRectificacion?: ImporteRectificacion
  // --- misc opcionales ---
  RefExterna?: string
  /** 'S' si corrige un registro anterior de la misma factura. */
  Subsanacion?: 'S' | 'N'
  /** Rechazo previo de la AEAT; 'X' (solo con Subsanacion='S') si el registro no existe en la AEAT. */
  RechazoPrevio?: 'S' | 'N' | 'X'
  FechaOperacion?: string
  FacturaSimplificadaArt7273?: 'S' | 'N'
  FacturaSinIdentifDestinatarioArt61d?: 'S' | 'N'
}

/**
 * Fecha de hoy en formato dd-mm-yyyy. Usa la hora peninsular y no la del servidor:
 * en UTC, entre las 0:00 y las 2:00 de España saldría el día anterior.
 * Para emisores canarios, pasa 'Atlantic/Canary'.
 */
export function hoyDdMmYyyy(zona = 'Europe/Madrid'): string {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: zona,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date())
  return partes.replace(/\//g, '-')
}

/**
 * Construye un RegistroAlta completo a partir de los campos de negocio.
 * Rellena IDVersion, TipoHuella, FechaExpedicionFactura, FechaHoraHusoGenRegistro,
 * IDFactura, Encadenamiento y calcula la Huella SHA-256.
 */
export function crearAlta(n: NuevaAlta): RegistroAlta {
  const fechaExp = n.FechaExpedicionFactura ?? hoyDdMmYyyy()
  const fechaHora = n.FechaHoraHusoGenRegistro ?? new Date().toISOString()
  const tipo = n.TipoFactura ?? 'F1'
  const encadenamiento: Encadenamiento = n.Encadenamiento ?? { PrimerRegistro: 'S' }
  const huellaAnterior =
    'PrimerRegistro' in encadenamiento ? '' : encadenamiento.RegistroAnterior.Huella

  const idFactura: IDFactura = {
    IDEmisorFactura: n.IDEmisorFactura,
    NumSerieFactura: n.NumSerieFactura,
    FechaExpedicionFactura: fechaExp,
  }

  const huella = computeHuellaAlta({
    IDEmisorFactura: n.IDEmisorFactura,
    NumSerieFactura: n.NumSerieFactura,
    FechaExpedicionFactura: fechaExp,
    TipoFactura: tipo,
    CuotaTotal: n.CuotaTotal,
    ImporteTotal: n.ImporteTotal,
    huellaAnterior,
    FechaHoraHusoGenRegistro: fechaHora,
  })

  const registro: RegistroAlta = {
    IDVersion: '1.0',
    IDFactura: idFactura,
    NombreRazonEmisor: n.NombreRazonEmisor,
    TipoFactura: tipo,
    DescripcionOperacion: n.DescripcionOperacion,
    Desglose: n.Desglose,
    CuotaTotal: n.CuotaTotal,
    ImporteTotal: n.ImporteTotal,
    Encadenamiento: encadenamiento,
    SistemaInformatico: n.SistemaInformatico,
    FechaHoraHusoGenRegistro: fechaHora,
    TipoHuella: '01',
    Huella: huella,
  }

  // Opcional: solo asignar si está definido (exactOptionalPropertyTypes)
  if (n.RefExterna !== undefined) registro.RefExterna = n.RefExterna
  if (n.Subsanacion !== undefined) registro.Subsanacion = n.Subsanacion
  if (n.RechazoPrevio !== undefined) registro.RechazoPrevio = n.RechazoPrevio
  if (n.TipoRectificativa !== undefined) registro.TipoRectificativa = n.TipoRectificativa
  if (n.FacturasRectificadas !== undefined) registro.FacturasRectificadas = n.FacturasRectificadas
  if (n.FacturasSustituidas !== undefined) registro.FacturasSustituidas = n.FacturasSustituidas
  if (n.ImporteRectificacion !== undefined) registro.ImporteRectificacion = n.ImporteRectificacion
  if (n.FechaOperacion !== undefined) registro.FechaOperacion = n.FechaOperacion
  if (n.FacturaSimplificadaArt7273 !== undefined)
    registro.FacturaSimplificadaArt7273 = n.FacturaSimplificadaArt7273
  if (n.FacturaSinIdentifDestinatarioArt61d !== undefined)
    registro.FacturaSinIdentifDestinatarioArt61d = n.FacturaSinIdentifDestinatarioArt61d
  if (n.Destinatarios !== undefined) registro.Destinatarios = n.Destinatarios

  return registro
}

/** Campos de negocio de una anulación. Los técnicos los rellena crearAnulacion. */
export interface NuevaAnulacion {
  /** Factura que se anula. */
  IDFactura: IDFactura
  SistemaInformatico: SistemaInformatico
  /** ISO 8601 con huso. Por defecto: new Date().toISOString(). */
  FechaHoraHusoGenRegistro?: string
  /** Por defecto: { PrimerRegistro: 'S' }. */
  Encadenamiento?: Encadenamiento
  RefExterna?: string
  SinRegistroPrevio?: 'S' | 'N'
  RechazoPrevio?: 'S' | 'N'
}

/** Construye un RegistroAnulacion completo y calcula su huella. */
export function crearAnulacion(n: NuevaAnulacion): RegistroAnulacion {
  const encadenamiento: Encadenamiento = n.Encadenamiento ?? { PrimerRegistro: 'S' }
  const fechaHora = n.FechaHoraHusoGenRegistro ?? new Date().toISOString()
  const registro: RegistroAnulacion = {
    IDVersion: '1.0',
    IDFactura: n.IDFactura,
    Encadenamiento: encadenamiento,
    SistemaInformatico: n.SistemaInformatico,
    FechaHoraHusoGenRegistro: fechaHora,
    TipoHuella: '01',
    Huella: computeHuellaAnulacion({
      IDEmisorFacturaAnulada: n.IDFactura.IDEmisorFactura,
      NumSerieFacturaAnulada: n.IDFactura.NumSerieFactura,
      FechaExpedicionFacturaAnulada: n.IDFactura.FechaExpedicionFactura,
      huellaAnterior:
        'PrimerRegistro' in encadenamiento ? '' : encadenamiento.RegistroAnterior.Huella,
      FechaHoraHusoGenRegistro: fechaHora,
    }),
  }
  if (n.RefExterna !== undefined) registro.RefExterna = n.RefExterna
  if (n.SinRegistroPrevio !== undefined) registro.SinRegistroPrevio = n.SinRegistroPrevio
  if (n.RechazoPrevio !== undefined) registro.RechazoPrevio = n.RechazoPrevio
  return registro
}
