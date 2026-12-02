# Portfolio V3 — Facundo Pérez

Migración inicial a Astro 5 + TypeScript + CSS personalizado. Sitio estático para GitHub Pages, sin React, backend ni base de datos.

## Inicio local

Requiere Node.js 22.12 o superior, npm y Python 3 (solo para la validación de enlaces).

```sh
npm install
npm run dev
```

Abrir la URL local que informe Astro (normalmente http://localhost:4321). Para verificar antes de publicar:

```sh
npm test
npm run preview
```

No se incluye lockfile porque el entorno de preparación no tuvo acceso al registro npm. Generar y versionar `package-lock.json` con `npm install` en la primera ejecución; después cambiar CI de `npm install` a `npm ci`.

## Alcance y procedencia

Base: referencia `origin/main` (`3c9773b`) incluida en el ZIP entregado, posterior a su HEAD local (`ef571bc`). Se preservan los 12 documentos HTML (las rutas se generan con `build.format: 'file'`), sus imágenes, videos, CV, SEO y contenidos técnicos. El listado y el inicio usan los componentes y datos tipados de `src/components` y `src/data`; los casos técnicos conservan su markup y CSS específicos migrados a plantillas Astro. Se prioriza evidencia real, incluida la captura de Proxmox. Se actualiza la disponibilidad laboral y el fin de clases sin afirmar titulación expedida.

- `src/layouts/Base.astro`: layout, navegación, metadatos y footer comunes.
- `src/pages/`: rutas y casos técnicos.
- `src/styles/global.css`: diseño V3; `legacy.css`: estilos de casos anteriores, conservados para evitar pérdidas.
- `src/scripts/site.ts`: menú accesible, tira de tecnologías pausables y envío progresivo de formulario.
- `public/`: recursos públicos y archivos originales.

## Publicación (no automática)

1. Crear una rama independiente `feature/portfolio-v3` en el repositorio existente, respaldando `main`.
2. Integrar estos archivos en la rama y eliminar los HTML, JS y CSS antiguos de la raíz solo después de revisar el diff. Eliminar el workflow de validación V2 si apunta a archivos retirados. No borrar `.git`.
3. Ejecutar `npm test`, revisar el sitio local en móvil y escritorio, confirmar enlaces y CV.
4. Revisar el endpoint existente de Formspree y confirmar recepción de un envío real.
5. Tras aprobar la rama y fusionarla, configurar Settings → Pages → Source → GitHub Actions y ejecutar manualmente el workflow Portfolio V3 desde `main`. No se ejecuta despliegue automático en push ni PR.

## Pendientes de aprobación y validación

- No se ejecutó `astro check` ni `astro build`: npm no pudo resolver el registro en el entorno de preparación. No hay certificación de render visual ni del despliegue.
- No se envió un mensaje real a Formspree. Un HTTP 2xx confirma aceptación del servicio, no entrega a la bandeja.
- Revisar qué PDF de CV corresponde a la versión vigente (se conserva el enlace de la base original).
- Traducción inglesa, modo claro, casos nuevos (S.I.G.T.O. 2.0, eGuita y ERP white-label) y limpieza completa de CSS heredado quedan fuera de esta primera iteración. No se presentan funcionalidades no documentadas como terminadas.
- Se mantienen las dependencias externas de fuente e iconos originales; se puede valorar alojarlas localmente.
