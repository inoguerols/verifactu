import 'reflect-metadata'
import { readFileSync } from 'node:fs'
import { afterEach, expect, test, vi } from 'vitest'
import { crearAlta, crearAnulacion, hoyDdMmYyyy } from '../src/factura.js'
import { lintCadena, validarCamposAlta } from '../src/lint.js'
import { qrUrl } from '../src/qr.js'
import { SerieManager } from '../src/serie.js'
import type { NuevaAlta } from '../src/factura.js'
import { xmlRegistroAlta, xmlRegistroAnulacion } from '../src/xml.js'

const envio = JSON.parse(readFileSync(new URL('../examples/envio-alta.json', import.meta.url), 'utf8'))
const { IDFactura: idEjemplo, Encadenamiento: _e, Huella: _h, ...resto } = envio.alta
const datos = (num: string): Omit<NuevaAlta, 'Encadenamiento'> => ({ ...resto, ...idEjemplo, NumSerieFactura: num })
const SIF = envio.alta.SistemaInformatico

afterEach(() => vi.useRealTimers())

test('QR: un sistema NO VERI*FACTU usa su propio servicio de cotejo', () => {
  const p = { nif: '89890001K', numserie: 'A/1', fecha: '01-01-2025', importe: '1.00' }
  expect(qrUrl(p, 'produccion', 'no-verifactu')).toMatch(
    /^https:\/\/www2\.agenciatributaria\.gob\.es\/wlpl\/TIKE-CONT\/ValidarQRNoVerifactu\?nif=/,
  )
  expect(qrUrl(p, 'pruebas', 'no-verifactu')).toContain('prewww2.aeat.es/wlpl/TIKE-CONT/ValidarQRNoVerifactu?')
  expect(qrUrl(p)).toContain('/ValidarQR?')
})

test('la cadena mezcla altas y anulaciones, y lintCadena la valida', async () => {
  const c = new SerieManager({ serie: 'SIF-1' })
  const a1 = await c.anadirAlta(datos('A/1'))
  const b1 = await c.anadirAlta(datos('B/1')) // otra serie de facturación, misma cadena
  const x = await c.anadirAnulacion({ IDFactura: a1.IDFactura, SistemaInformatico: SIF })
  const a2 = await c.anadirAlta(datos('A/2'))
  expect(x.Encadenamiento).toEqual({ RegistroAnterior: { ...b1.IDFactura, Huella: b1.Huella } })
  expect(a2.Encadenamiento).toEqual({ RegistroAnterior: { ...a1.IDFactura, Huella: x.Huella } })
  const cadena = [{ alta: a1 }, { alta: b1 }, { anulacion: x }, { alta: a2 }]
  expect(lintCadena(cadena).incidencias.filter((i) => i.nivel === 'error')).toEqual([])
  // quitar la anulación de en medio rompe la cadena
  const codigos = lintCadena([{ alta: a1 }, { alta: b1 }, { alta: a2 }]).incidencias.map((i) => i.code)
  expect(codigos).toContain('cadena-rota')
})

test('fecha: a las 0:30 de España la factura es de hoy, aunque en UTC sea ayer', () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2027-07-14T22:30:00Z'))
  expect(hoyDdMmYyyy()).toBe('15-07-2027')
  const codigos = (f: string) =>
    validarCamposAlta(crearAlta({ ...datos('A/1'), FechaExpedicionFactura: f })).incidencias.map((i) => i.code)
  expect(codigos('15-07-2027')).not.toContain('fecha-futura')
  expect(codigos('16-07-2027')).toContain('fecha-futura')
})

test('XML: subsanación en altas y referencias en anulaciones, en orden XSD', () => {
  const alta = crearAlta({ ...datos('A/1'), Subsanacion: 'S', RechazoPrevio: 'X' })
  expect(xmlRegistroAlta(alta, envio.cabecera)).toMatch(
    /<\/sf:NombreRazonEmisor><sf:Subsanacion>S<\/sf:Subsanacion><sf:RechazoPrevio>X<\/sf:RechazoPrevio><sf:TipoFactura>/,
  )
  const anul = crearAnulacion({
    IDFactura: alta.IDFactura, SistemaInformatico: SIF, RefExterna: 'R1', SinRegistroPrevio: 'S', RechazoPrevio: 'N',
  })
  expect(xmlRegistroAnulacion(anul, envio.cabecera)).toMatch(
    /<\/sf:IDFactura><sf:RefExterna>R1<\/sf:RefExterna><sf:SinRegistroPrevio>S<\/sf:SinRegistroPrevio><sf:RechazoPrevio>N<\/sf:RechazoPrevio><sf:Encadenamiento>/,
  )
})
