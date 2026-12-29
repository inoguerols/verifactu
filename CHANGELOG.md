# Changelog

## [1.6.0](https://github.com/inoguerols/verifactu/compare/verifactu-v1.5.3...verifactu-v1.6.0) (2026-12-29)


### Features

* cadena única de altas y anulaciones, QR no VERI*FACTU y subsanación ([#28](https://github.com/inoguerols/verifactu/issues/28)) ([a05d099](https://github.com/inoguerols/verifactu/commit/a05d099f36d8b5194ddb4fac385ee7f1c5b61b6b))


### Bug Fixes

* **deps:** actualizar dependencias con avisos de seguridad ([#17](https://github.com/inoguerols/verifactu/issues/17)) ([66712ad](https://github.com/inoguerols/verifactu/commit/66712ad5c63c69ad0e61dd60b53ee18e1d564301))
* recuperar la compatibilidad con Node 18 ([#29](https://github.com/inoguerols/verifactu/issues/29)) ([d1bd63f](https://github.com/inoguerols/verifactu/commit/d1bd63f7e0f8dd8ea242a1a25146021867f79ea0))

## [1.5.3](https://github.com/inoguerols/verifactu/compare/verifactu-v1.5.2...verifactu-v1.5.3) (2026-09-21)


### Bug Fixes

* **lint:** R5 no debe exigir Destinatarios ([#15](https://github.com/inoguerols/verifactu/issues/15)) ([902b278](https://github.com/inoguerols/verifactu/commit/902b2782a0d00bb679e108ccdb39390fd3cc0294))

## [1.5.2](https://github.com/inoguerols/verifactu/compare/verifactu-v1.5.1...verifactu-v1.5.2) (2026-09-09)


### Bug Fixes

* actualizar dependencias vulnerables ([e118022](https://github.com/inoguerols/verifactu/commit/e1180227d198750abab8ffdcfe21c0fc54de87a2))
* actualizar dependencias vulnerables ([3b4306f](https://github.com/inoguerols/verifactu/commit/3b4306f5bca568e0ee28f1e72857e0d9d5991559))

## [1.5.1](https://github.com/inoguerols/verifactu/compare/verifactu-v1.5.0...verifactu-v1.5.1) (2026-08-31)


### Bug Fixes

* corregir integridad y serialización VeriFactu ([3533013](https://github.com/inoguerols/verifactu/commit/353301374ec5d76be8713c50a1d5835b4e8c3aa4))
* corregir validación y serialización Verifactu ([6b3800b](https://github.com/inoguerols/verifactu/commit/6b3800be4d19da362196734530f8fb6680d53909))

## [1.5.0](https://github.com/inoguerols/verifactu/compare/verifactu-v1.4.0...verifactu-v1.5.0) (2026-08-31)


### Features

* mejorar validación y consulta de registros VeriFactu ([b89d9f9](https://github.com/inoguerols/verifactu/commit/b89d9f9cf53922e13dab0297072df70c56dbdd45))


### Bug Fixes

* extraer EstadoRegistro, CodigoErrorRegistro y DescripcionErrorRegistro de objeto contenedor en consultas AEAT ([a8e26be](https://github.com/inoguerols/verifactu/commit/a8e26bec667f2607ef1b592d84e9d4af5da4453c))

## [1.4.0](https://github.com/inoguerols/verifactu/compare/verifactu-v1.3.0...verifactu-v1.4.0) (2026-07-15)


### Features

* SqliteStore opcional para SerieStore (issue [#2](https://github.com/inoguerols/verifactu/issues/2)) ([8432e32](https://github.com/inoguerols/verifactu/commit/8432e3285d5b5599121b4445b430dceda7904829))


### Bug Fixes

* **ci:** pin npm a la rama 11.x en publish.yml ([b4d6d0f](https://github.com/inoguerols/verifactu/commit/b4d6d0fccac6ecce6adca97af6ac284a77d36925))
* corregir parseo de respuesta de consulta y namespace SOAP ([#4](https://github.com/inoguerols/verifactu/issues/4)) ([099b750](https://github.com/inoguerols/verifactu/commit/099b750adc53d5e5acef3150b9433a6ceffbdb04))
* **pkg:** bin verifactu = dist/cli.js (npm rechazaba el ./) ([e010408](https://github.com/inoguerols/verifactu/commit/e010408a22fe161f920468b40e8cf6d357798c62))
