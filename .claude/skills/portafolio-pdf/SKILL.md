---
name: portafolio-pdf
description: >-
  Genera el portafolio + CV en PDF de Doménica a medida para una oferta de
  trabajo concreta. Úsalo SIEMPRE que suba una captura (screenshot) de una oferta
  de empleo (LinkedIn, InfoJobs, web de un estudio, email de un reclutador…) o
  pegue el texto de la oferta y diga cosas como "hazme el portafolio para esto",
  "quiero aplicar", "me postulo a este trabajo", "portafolio en PDF", "adapta mi
  portafolio", o simplemente mande la captura de una vacante a secas. El skill lee
  la oferta, elige los proyectos que encajan, escribe los textos y genera un PDF
  A4 apaisado con la marca darqdis (Poppins, oxblood, beige). No lo uses para
  cambios de la web ni para la página /application/ (esa es otra cosa).
---

# Portafolio PDF a medida

Doménica sube la captura de una oferta. Tú le devuelves un PDF listo para enviar,
adaptado a esa empresa y a ese puesto: portada "Preparado para {empresa}", una
página de "por qué yo" que responde a lo que pide la oferta, 3–5 proyectos
elegidos para ese puesto, CV y contacto.

Todo el diseño ya está hecho en `scripts/build.mjs`. Tu trabajo es **leer la
oferta, decidir y escribir**; el script maqueta.

```
.claude/skills/portafolio-pdf/
├── scripts/build.mjs          ← maqueta y exporta el PDF (no hace falta tocarlo)
├── datos/perfil.json          ← CV: experiencia, formación, capacidades, contacto (EN + ES)
├── datos/proyectos-extra.json ← etiquetas por proyecto + proyectos que no están en la web
├── ejemplos/ejemplo-retail-en.json ← una ficha de oferta completa, para copiar la forma
└── fonts/                     ← Poppins (local, no depende de internet)
```

Los proyectos se leen **en vivo de `proyecto.html`** (objeto `DATA`): renders,
textos en ES/EN, tipo, año, ubicación. Si Doménica añade un proyecto a la web,
ya está disponible aquí (añádele etiquetas en `proyectos-extra.json`).

## El flujo, de un vistazo

1. Leer la oferta → empresa, puesto, ciudad, idioma, qué piden.
2. Elegir 3–5 proyectos y la portada.
3. Escribir los textos (cortos y verdaderos).
4. Guardar la ficha en `_meta/portafolios/` y correr el script.
5. Mirar las vistas previas, corregir lo que no quepa.
6. Mandarle el PDF y guardar la ficha (commit + push).

Trabaja desde la raíz del repo (donde está `proyecto.html`).

---

## Paso 1 — Leer la oferta

Mira la captura con atención (puede venir recortada o en varias imágenes). Saca:

- **empresa** y **puesto** tal como aparecen (respeta mayúsculas de la marca).
- **ciudad** del puesto (si no sale, usa Barcelona).
- **idioma**: el de la oferta. Oferta en inglés → PDF en inglés (`"en"`); en
  español → `"es"`. Si es en catalán u otro, usa español salvo que ella diga otra cosa.
- **qué piden**: los 3–5 requisitos que más pesan (experiencia en retail, 3D,
  documentación técnica, gestión de obra, hospitality, workplace, eventos…).
- **sector**: retail · hospitality/F&B · residencial · workplace/oficinas · eventos/pop-ups.

Solo si no se lee la empresa o el puesto, pregunta **una vez** y en corto. Todo
lo demás lo decides tú.

Si en vez de captura manda un link: los portales (LinkedIn, InfoJobs) suelen
bloquear la descarga desde aquí; pídele la captura o el texto, sin insistir.

## Paso 2 — Elegir proyectos y portada

Etiquetas en `datos/proyectos-extra.json`. Guía rápida:

| La oferta va de… | Empieza por |
|---|---|
| Retail, tiendas, concept store, marca → espacio | `sisters-kitchen`, `piza`, `holy-cow` + 1 residencial de lujo (`diagonal-499`) para el nivel de acabado |
| Hospitality, restaurantes, F&B | `sisters-kitchen`, `piza` + `roca-lisa` o `el-tarter` (sensación de hotel) |
| Residencial / interiorismo de lujo | `diagonal-499`, `roca-lisa`, `el-tarter`, `park-turo`, `bisbe` |
| Reformas | `platja-daro`, `apartamento-parisino` + 1–2 residenciales |
| Workplace, oficinas, empresas tech | 1–2 retail (traducción de marca) + `diagonal-499` (despacho) + `bisbe` |
| 3D / visualización | los que tienen más renders: `park-turo`, `el-tarter`, `roca-lisa`, `diagonal-499` |

- **3 a 5 proyectos.** Ordénalos de más a menos relevante: el primero es el que
  mejor responde a la oferta.
- Cada proyecto ocupa una página: render grande + hasta 2 pequeños. Por defecto
  usa el render principal y los dos primeros de la galería. Si otros encajan
  mejor con el puesto (ej. el despacho para una oferta de oficinas), elígelos en
  `"imagenes"` (el primero es el grande). Las rutas están en `DATA` de
  `proyecto.html` (`hero` y `gallery`).
- Los de retail (`sisters-kitchen`, `piza`, `holy-cow`, `apartamento-parisino`)
  tienen una sola imagen: salen a página completa, está bien.
- **Portada:** un render potente que **no** sea el mismo que el grande del
  proyecto 01 (si no, se repite en la página 3). Ej. `piza.jpg`, o un render de
  la galería de otro proyecto.

## Paso 3 — Escribir los textos

Reglas duras:

- **Nada inventado.** Solo hechos de `perfil.json` y de los proyectos: empresas,
  años, software, ciudades, lo que hizo. No inventes clientes, cifras, premios
  ni herramientas que no estén ahí. Si la oferta pide algo que no tiene (ej.
  Revit avanzado, alemán), no lo pongas en el encaje: elige otro requisito.
- **Cortos.** Doménica quiere textos con impacto, no largos. Límites:
  - `titular`: máx. 9 palabras, con **una** palabra clave entre `<em>…</em>`
    (sale en oxblood).
  - `intro`: máx. 55 palabras. Primera frase sobre lo que la empresa necesita,
    luego por qué ella encaja. En primera persona.
  - `encaje`: 3–4 filas. `piden` máx. 6 palabras (con palabras de la oferta);
    `aporto` máx. 18 palabras, con una prueba concreta (empresa, proyecto, software).
  - `porque` de cada proyecto: máx. 25 palabras, ligado a algo de la oferta.
  - `cierre`: máx. 30 palabras, cercano, sin frases hechas.
- **Voz natural**, nada de tono de IA: evita "apasionada", "sinergia",
  "no solo X sino Y", tríadas forzadas, guiones largos por todas partes.
- **Idioma**: todo en el idioma de la oferta. En español de España (buscáis, os).

Opcionales:

- `experiencia.orden`: pon primero los puestos más relevantes (ids: `luv`,
  `bauden`, `marina`, `omah`, `construbal`). Ej. retail → `marina`, `bauden`, `luv`…
- `experiencia.ocultar`: ids que sobran (ej. `construbal` en ofertas senior).
- `experiencia.desc`: `{ "marina": "texto" }` para reenfocar una descripción
  (mismos hechos, otras palabras; máx. 35 palabras).
- `capacidades`: lista propia de 8–10 capacidades (sacadas de `perfil.json`)
  ordenadas según la oferta. Si no, salen las de siempre.
- `acento`: color de acento. Por defecto el oxblood de la marca `#5C2E26`. Usa
  el color de la empresa solo si ella lo pide, y solo si es oscuro (se lee
  sobre fondo claro).
- `fecha`: si no, se pone el mes actual.

## Paso 4 — Guardar la ficha y generar

Nombre: `_meta/portafolios/AAAA-MM-<empresa-en-minusculas-con-guiones>.json`
(ej. `_meta/portafolios/2026-12-casa-norte.json`). Copia la forma de
`ejemplos/ejemplo-retail-en.json`.

```bash
node .claude/skills/portafolio-pdf/scripts/build.mjs _meta/portafolios/2026-12-casa-norte.json --preview _meta/portafolios/vista/2026-12-casa-norte
```

Saca `_meta/portafolios/2026-12-casa-norte.pdf` y un PNG por página en la
carpeta de vista. Si Playwright no está instalado (pasa en un PC propio, no en
la nube): `npm i -g playwright` y `npx playwright install chromium`.

## Paso 5 — Revisar

- Si el script dice **"Textos que no caben"**, acorta ese texto en la ficha y
  vuelve a generar. No toques el CSS para que quepa.
- Mira al menos la portada, la página 2 y un proyecto en las vistas previas:
  que la portada no repita el render del proyecto 01, que los recortes de los
  renders se vean bien, que no haya nada raro.

## Paso 6 — Entregar

- Mándale el PDF con `SendUserFile` (y las vistas previas solo si las pide).
- En el mensaje, en 2–3 líneas: qué proyectos elegiste y por qué, y qué
  requisito de la oferta respondiste en la página 2. Ofrece cambiar proyectos,
  tono o idioma.
- Guarda la ficha `.json` con commit + push en la rama de trabajo (los PDF y
  las vistas están en `.gitignore`: pesan y se regeneran con la ficha). No hace
  falta PR: no cambia la web.

## Cambios que pide después

Todo se cambia en la ficha y se regenera: otro proyecto, otro orden, otra
portada, otro idioma ("hazlo en inglés"), otro color. Si cambia algo de su CV
(nuevo trabajo, nuevo software), cámbialo en `datos/perfil.json` (EN y ES) para
que valga en todos los portafolios siguientes, y avísale de que la web
`/application/` tiene su propio CV aparte.
