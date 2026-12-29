import QRCode from 'qrcode'
import type { Entorno } from './types.js'

// Código QR de cotejo VeriFactu (cap. VIII Orden HAC/1177/2024, doc QR v0.5.0).
// Contenido = URL HTTPS al servicio de la AEAT con 4 parámetros URL-encoded.

export const QR_ENDPOINTS: Record<Entorno, string> = {
  produccion: 'https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQR',
  pruebas: 'https://prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQR',
}

/** Cotejo de facturas emitidas por sistemas NO VERI*FACTU (doc QR v0.5.0, §5.2 y §8). */
export const QR_ENDPOINTS_NO_VERIFACTU: Record<Entorno, string> = {
  produccion: 'https://www2.agenciatributaria.gob.es/wlpl/TIKE-CONT/ValidarQRNoVerifactu',
  pruebas: 'https://prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQRNoVerifactu',
}

/** Modalidad del sistema que emite la factura: determina la URL de cotejo y la leyenda. */
export type ModoSif = 'verifactu' | 'no-verifactu'

/**
 * Leyendas de las facturas VERI*FACTU (cualquiera de las dos es válida).
 * Las de un sistema NO VERI*FACTU no llevan ninguna: `noVerifactu` conserva su
 * nombre por compatibilidad, pero es la forma larga de la leyenda VERI*FACTU.
 */
export const LEYENDA = {
  verifactu: 'VERI*FACTU',
  noVerifactu: 'Factura verificable en la sede electrónica de la AEAT',
} as const

export interface QrParams {
  /** NIF del emisor (sin guiones). */
  nif: string
  /** Número + serie de la factura. */
  numserie: string
  /** Fecha de expedición, formato DD-MM-YYYY. */
  fecha: string
  /** Importe total, separador decimal punto. */
  importe: string
}

/** Construye la URL de cotejo con los 4 parámetros en orden y URL-encoded. */
export function qrUrl(
  p: QrParams,
  entorno: Entorno = 'produccion',
  modo: ModoSif = 'verifactu',
): string {
  // Orden fijo (nif, numserie, fecha, importe) y URL-encoding RFC 3986 sobre UTF-8:
  // encodeURIComponent codifica '/'→%2F, ' '→%20, '&'→%26… (deja '.' intacto en importe).
  const qs =
    `nif=${encodeURIComponent(p.nif)}` +
    `&numserie=${encodeURIComponent(p.numserie)}` +
    `&fecha=${encodeURIComponent(p.fecha)}` +
    `&importe=${encodeURIComponent(p.importe)}`
  const endpoints = modo === 'no-verifactu' ? QR_ENDPOINTS_NO_VERIFACTU : QR_ENDPOINTS
  return `${endpoints[entorno]}?${qs}`
}

/** PNG (data URL) del QR, nivel de corrección M, listo para incrustar. */
export function qrDataUrl(
  p: QrParams,
  entorno: Entorno = 'produccion',
  modo: ModoSif = 'verifactu',
): Promise<string> {
  return QRCode.toDataURL(qrUrl(p, entorno, modo), { errorCorrectionLevel: 'M', margin: 2 })
}

/** SVG del QR, nivel de corrección M. */
export function qrSvg(
  p: QrParams,
  entorno: Entorno = 'produccion',
  modo: ModoSif = 'verifactu',
): Promise<string> {
  return QRCode.toString(qrUrl(p, entorno, modo), { type: 'svg', errorCorrectionLevel: 'M', margin: 2 })
}

/**
 * SVG del QR con la leyenda "VERI*FACTU" debajo, listo para incrustar en factura.
 * Extiende el viewBox del SVG generado y añade un <text> al pie.
 */
export async function qrFacturaSvg(p: QrParams, entorno: Entorno = 'produccion'): Promise<string> {
  const svg = await qrSvg(p, entorno)
  const m = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(svg)
  const wStr = m?.[1] ?? '256'
  const hStr = m?.[2] ?? '256'
  const w = Number(wStr)
  const h = Number(hStr)
  const labelH = Math.max(3, w * 0.09)
  const newH = h + 4 + labelH
  return svg
    .replace(`viewBox="0 0 ${wStr} ${hStr}"`, `viewBox="0 0 ${w} ${newH}"`)
    .replace(
      '</svg>',
      `<text x="${w / 2}" y="${newH - 2}" text-anchor="middle" font-size="${labelH}" font-family="sans-serif" fill="#000">${LEYENDA.verifactu}</text></svg>`,
    )
}
