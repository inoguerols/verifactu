// Prueba dist/ sin vitest, para ejecutarla también en Node 18 (requiere `npm run build` y openssl).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { firmarRegistro, validarNif, verificarFirma } from '../dist/index.js'

assert.equal(validarNif('12345678Z'), true)

// Certificado autofirmado de usar y tirar: no se guarda ninguna clave en el repositorio.
const dir = mkdtempSync(join(tmpdir(), 'verifactu-'))
try {
  const key = join(dir, 'key.pem')
  const cert = join(dir, 'cert.pem')
  execFileSync(
    'openssl',
    ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=Test', '-keyout', key, '-out', cert],
    { stdio: 'ignore' },
  )
  const firmado = await firmarRegistro('<r><x>hola</x></r>', { cert: readFileSync(cert), key: readFileSync(key) })
  assert.equal(await verificarFirma(firmado), true)
  assert.equal(await verificarFirma(firmado.replace('hola', 'adios')), false)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(`compat OK en Node ${process.version}`)
