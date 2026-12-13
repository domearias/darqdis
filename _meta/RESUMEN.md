# darqdis.com — RESUMEN VIVO DEL PROYECTO

> **Para Claude:** lee este archivo al iniciar cada sesión en vez de releer el chat (ahorra créditos). **Actualízalo al final de cada avance.**
> **Para Doménica:** este es el estado real del sitio, las decisiones y lo pendiente.
>
> **Última actualización:** 2026-11-22
>
> 📘 **Brand Book visual:** abre `BRANDBOOK.html` (en esta misma carpeta) — logo, color, tipografía, componentes, voz, y **plantillas de carrusel**. Es la referencia de diseño para el sitio Y para las redes.

---

## 1. QUÉ ES Y DÓNDE VIVE

- Sitio de **Doménica Arias** — arquitecta, retail & interior designer (Quito / Barcelona) + **ArquiLab** (su curso de SketchUp + Layout).
- **Carpeta de trabajo (repo):** `G:\Mi unidad\01 DOMENICA\01 ARQUITECTURA\10 DARQDIS\01 WEBSITE\WEBSITE\`
- **Deploy:** git push a `main` → GitHub `domearias/darqdis` → **GitHub Pages** (auto-deploy). Dominio **darqdis.com** (DNS en Namecheap). No hay Netlify.
- **Publicar = `git push origin main`** desde la carpeta `WEBSITE\`. Sale en vivo en ~1–2 min.
- **Google Analytics:** gtag `G-GLL4M44JNR` en todas las páginas.

## 2. PÁGINAS (todas en vivo)

| URL | Archivo | Qué es |
|-----|---------|--------|
| `/` | index.html | **Home** — embudo de ArquiLab (público: estudiantes) |
| `/arquilab` | arquilab.html | Página de ventas del curso |
| `/proyectos` | proyectos.html | Portafolio índice — **fondo oscuro**, **galería en grid** (3 col escritorio / 2 tablet / 1 móvil), solo nombre + ubicación (público: clientes/estudios) |
| `/proyecto?p=slug` | proyecto.html | Ficha individual (slugs: sisters-kitchen, piza, holy-cow). **NO TOCAR** — usa paleta vieja (cream) a propósito |
| `/biblioteca` | biblioteca.html | Buscador de modelos 3D curados |
| `/contacto` | contacto.html | Página de contacto |
| ocultas | revolut.html, application/, coming-soon.html | Sin enlazar, noindex |

## 3. SISTEMA VISUAL (reglas duras)

- **Tipografía (desde 2026-11-22, sistema de /application/):** títulos **Poppins 700 en MAYÚSCULAS** (tracking -0.02em); **una sola familia: Poppins** (la Frunchy Sage se retiró el 2026-11-22: Domenica no la quiere en ninguna página); frases de apoyo en Poppins 300; partes destacadas de los títulos (`<em>`) en Poppins 700 mayúsculas en oxblood; texto **Poppins 300**; labels Poppins 500 espaciado. Botones **píldora**, tarjetas con **radio 22px**, hero partido con panel beige `#ECE6DC` + banda oscura con el wordmark DOMÉNICA ARIAS. Referencia viva: `application/index.html` y la home `index.html`. (Playfair + Archivo ya no se usan.)
- **Ritmo de fondos** (todas las páginas menos /proyectos que es todo oscuro):
  - **Blanco `#FAFAF7`** = fondo por defecto (dominante) — token `--bone`
  - **Beige `#F0EDE6`** = acento, solo algunas bandas — token `--beige`
  - **Espresso `#1A1714`** = impacto (resultados, oferta, footer) — token `--espresso`
  - **REGLA: nunca 3 secciones seguidas del mismo tono.**
- **Acentos:**
  - **Oxblood `#5C2E26`** = **acento de marca + dinero** (actualizado 2026-07-22). Úsalo libre como acento editorial: itálicas de títulos (sobre fondos claros), números, comillas, líneas, detalles. Sigue siendo el color del dinero. **Guardrail:** el BOTÓN sólido oxblood se reserva para comprar (Hotmart); acciones gratis = botón neutro. **Contraste:** sobre fondo espresso el oxblood no se lee → ahí el acento va claro.
  - **Olivo `#6E6A4D`** = detalle estructural (punto del logo, algunos kickers, bordes activos). No en botón ni fondo grande.
- **Texto:** `--ink #111009` (principal), `--ink-soft #3D3830` (secundario).
- **Nav uniforme en TODAS las páginas:** logo `doménica.arqdis` + **ArquiLab · Proyectos · Biblioteca · Contacto** + botón **Inscríbete** (oxblood). Todo lleva a páginas (nunca scroll interno). Sin scroll-spy (no cambia de color al hacer scroll). Logo → `/`.

## 4. ARQUILAB — CÓMO SE VENDE

- **Ángulo héroe = EFICIENCIA / recuperar el tiempo.** No vender "láminas bonitas" (eso es consecuencia).
- **Metodología 3D** (su mayor activo): **Definir · Diseñar · Detallar.** Un solo flujo SketchUp + Layout, de la idea a los planos ejecutivos, con checkpoints con el cliente.
- **Prueba:** proyecto de 3 semanas → 2 fines de semana. "Dos sueldos al mes". Reemplaza 5 programas por uno.
- **Historia:** BN → OMA → Neo → Marina → Bauden → independiente en Barcelona (máster en negocios, Elisava, beca).
- **Precio:** $180 USD. Cupón general `HELLOARQUI` = 10% off. Garantía Hotmart 7 días. Link: `https://pay.hotmart.com/L102711072Y?off=q5ahpkm3`
- **Embajadora:** Gabriela Calvera (bloque destacado en resultados): PDF de su Passion Project (Drive `1BzwWLFsGThelwfVi9QvoANHvtUXBWf3E`), IG `@gabriela.calvera.arq`, cupón **GABYARQUILAB** (10%, precargado con `&coupon=GABYARQUILAB`). Patrón replicable para más embajadoras.
- **Masterclass gratis:** YouTube `PFnLW7rxm_g`.
- **Mockups del Passion Project de Domenica:** `/00.png`–`/04.png` (03 en el hero, resto en galería).

## 5. BIBLIOTECA 3D

- Es un **buscador curado**: modelos rehospedados de terceros (Marset, Minotti…), **NO modelados por Doménica**. Cada card acredita su **fuente**. Nunca decir que ella los modeló.
- **Idioma:** la página va **solo en español** (se quitaron las traducciones al inglés del hero/cierre/footer, 2026-09-07). Mantener un solo idioma.
- Datos en `biblioteca.json`. Modelos: **#001 Pace Pendant** (A-N-D), **#002 Minotti Block Outdoor**.
- Skill del repo (`.claude/skills/biblioteca-3d`) publica modelos nuevos + genera contenido de Instagram.

## 6. CONTENIDO / TESTIMONIOS

- **SIEMPRE usar mensajes REALES** de la carpeta de DMs de Doménica en Drive (folder `1-hr5xT4SiQK1Adddog3DbFaCMpPPwh4K`). Nunca inventar nombres/handles.
- Doménica **prefiere screenshots** de los DMs (más creíbles) sobre texto transcrito.
- Los DMs son anónimos (sin @ visible) → atribuir por rol + "nombres reservados por privacidad".
- Capturas ya usadas en /arquilab (`img/arquilab/`): dm-passion, dm-capa, dm-cliente.
- Foto oficial de Doménica: `portrait-transparente.png` (blazer negro, fondo transparente) — en hero del home y en "Quién te va a enseñar".

## 6.b TRABAJAR DESDE EL CELULAR / REMOTO

- **Este resumen y el brand book viven ahora en `WEBSITE/_meta/`** (dentro del repo). GitHub los guarda pero GitHub Pages NO los publica (Jekyll ignora carpetas que empiezan con `_`, y no hay `.nojekyll`). Así viajan con el repo a cualquier dispositivo. (La carpeta vieja `01 WEBSITE/_RESUMEN_DARQDIS/` quedó como copia; se puede borrar.)
- **Desde el celu:** abrir **claude.ai/code** en el navegador (o la app de Claude), entrar con la misma cuenta, y abrir el repo `domearias/darqdis`. Se trabaja sobre el mismo sitio; al hacer commit + push, se despliega igual a darqdis.com.
- **Ojo:** la versión web/cloud trabaja desde el **repo de GitHub**, no desde los archivos locales de la unidad G:. Todo lo que el sitio necesita está en el repo (por eso movimos el resumen a `_meta/`). Archivos sueltos en el Drive local (que no estén en el repo) no se ven desde el celu.

## 7. TRUCOS TÉCNICOS

- **Bajar imágenes grandes de Drive:** `curl -sL "https://drive.google.com/uc?export=download&id=FILEID" -o archivo` (funciona si el archivo es público por enlace). Verificar firma PNG/JPG. NO usar el MCP de Drive para binarios grandes (satura el contexto).
- **Leer texto de screenshots de DMs:** el MCP de Drive (`search_files`) ya devuelve el texto OCR en `contentSnippet`.

## 8. PREFERENCIAS DE DOMÉNICA (cómo trabajar)

- Publicar rápido e **iterar en vivo** (salvo que pida revisar antes).
- Textos con **impacto, no muy largos**.
- Fuentes: le gusta Playfair + Archivo; le molestan las tipografías "muy de IA/template".
- Testimonios: reales, con screenshots.
- **Mantener este RESUMEN.md actualizado** cada vez que se avanza.

## 8.b GENERACIÓN DE CARRUSELES / POSTS (flujo)

Doménica envía inspo + info → Claude genera carruseles on-brand (ver plantillas en `BRANDBOOK.html` §09).
- Formato **4:5 (1080×1350)**. Portada oscura (gancho) → 3–6 slides claros (valor, numerados) → cierre beige con CTA ("link en bio").
- Playfair en titulares, Archivo en cuerpo, paleta y reglas de acento del brand book. 1 idea por slide, títulos cortos, mucho aire.
- Se generan como HTML/slides que Doménica exporta como imágenes (o se ajustan juntas antes).

## 9. PENDIENTES / BUGS CONOCIDOS

- ⚠️ **Minotti #002:** falta subir `img/biblioteca/minoti-block-outdoor.png` al repo → imagen rota en vivo hasta que Doménica la suba.
- ⚠️ **Cupón GABYARQUILAB:** verificar en el checkout de Hotmart que el descuento se aplique solo con el link (la oferta debe tener el cupón activado en Hotmart).
- Encuadre de la foto en el hero/about: revisar en vivo, calibrable con `object-position`.
- `font-pairings.html` (comparador de fuentes) está en la carpeta pero NO se publica.
- **Idioma pendiente:** `index.html` y `proyecto.html` todavía tienen texto bilingüe (clase `.en` usada de forma inconsistente — a veces envuelve español). Si se quiere el sitio 100% en un idioma, revisar frase por frase (no borrar por clase). `biblioteca.html` ya quedó solo en español.

## 10. LOG DE AVANCES (breve, cronológico)

- **2026-07-14:** refactor v3 de index.html (bloques A–D): limpieza, tokens, estructura del home (Problema→Solución→Resultados→Biblioteca→Contacto).
- **2026-07-22:** /proyectos nuevo (work-row, oscuro); arreglados links rotos; cascada de tokens a biblioteca/arquilab; ritmo de color blanco/beige/oscuro; nav uniforme + /contacto; scroll-spy eliminado; **copy de ArquiLab reescrita (eficiencia + Metodología 3D + historia)**; embajadora Gaby; foto real; **DMs como screenshots**; tipografía Archivo 400 + base 17px. Todo publicado.
- **2026-07-22 (fin de sesión):** creado este RESUMEN.md + **BRANDBOOK.html** (brand book visual v1) en la carpeta `_RESUMEN_DARQDIS`. Tipografía marcada como provisional. Definido el flujo de generación de carruseles.
- **2026-07-22:** regla de **oxblood ampliada** (acento de marca, no solo dinero). Aplicado al sitio: itálicas de títulos en secciones claras pasan de gris a oxblood (las oscuras se quedan claras). Guardrail: botón sólido oxblood sigue reservado a CTAs de compra. Publicado.
- **2026-09-07:** **Biblioteca** pasada a **un solo idioma (español)** — quitadas las traducciones al inglés del hero, cierre de ArquiLab y footer. **Proyectos** rediseñado: de work-row (filas grandes con descripción larga) a **galería en grid** (3 col escritorio / 2 tablet / **1 col en móvil**), con solo **nombre + ubicación**; el detalle queda al abrir cada proyecto. **Rendimiento:** `loading="lazy"` + `decoding="async"` en las imágenes; portadas Sisters Kitchen / Piza / Holy Cow recomprimidas de ~2 MB a ~220 KB (JPEG q82, mismas dimensiones). Publicado (PR #35 y #36).
- **2026-11-13:** Dome quiere **reactivar @domenica.arqdis con una comunidad/foro de hacks de SketchUp** ("tips, no quejas") y monetizarla. Prioridad definida = **monetizar + ArquiLab**. Estrategia completa en Claude Doc: https://claude.ai/artifact/HGYaUpd1KWxN6UnsCds661 — embudo Redes→Comunidad→ArquiLab/plugins, cadencia de contenido, monetización por fases y plan de 90 días. **IMPORTANTE: el curso ya está en Hotmart y NO se migra**; la comunidad es una capa aparte que manda tráfico al link de Hotmart. Plataforma: empezar GRATIS (Discord recomendado para Fase 0); Skool (~$99/mes) solo cuando lance una membresía premium de pago. Pendiente: decidir plataforma de comunidad y empezar la semilla de 20-30 hacks.
- **2026-07-26:** Domenica pidió cambiar tipografía/estilo del home (referencias sitio "row" + wireframe). Se probó rediseño de index.html (Poppins, nav transparente + iconos sociales, hero estilo row, cards de estudiantes, bloque preséntate). **NO le gustó nada → revertido con git checkout (nunca publicado).** La marca se queda en **Playfair + Archivo**. Se creó **`_meta/CANVA_BRAND_KIT.html`** + **`_meta/logo/`** (logo wordmark oscuro/claro PNG transparente) para armar el Brand Kit en Canva (colores HEX, fuentes, logo, voz, formato 4:5). Nota: la fuente en BRANDBOOK.html sigue marcada "provisional" pero por ahora Playfair+Archivo es lo confirmado. Pinterest de Domenica: pinterest.com/domearias.
- **2026-11-22:** **Home rehecha con el estilo de /application/** (pedido de Domenica): hero partido (foto + panel beige), banda DOMÉNICA ARIAS, títulos Poppins 700 mayúsculas + leads en Frunchy itálica, botones píldora, tarjetas redondeadas. Mismo contenido y enlaces. Arreglados 2 fallos de móvil: scroll horizontal y menú hamburguesa atrapado en la barra (el `backdrop-filter` del nav). Rama `claude/home-estilo-application`. Pendiente: aplicar el mismo sistema a /arquilab, /proyectos, /biblioteca y /contacto si le gusta.
- **2026-11-22 (b):** **Estilo de /application/ en todo el sitio.** Nueva hoja común **`/css/marca.css`** (enlazada tras el `<style>` de arquilab, proyectos, biblioteca y contacto): h1/h2/h3 en Poppins 700 mayúsculas, `<em>` de títulos en Frunchy itálica, texto Poppins 300, botones píldora, acento oxblood, arreglo del menú móvil. Proyectos pasa a tarjetas redondeadas tipo "Selected Work" (sin bloques de color) + tarjeta final "¿Diseñamos el tuyo?" → /contacto. Biblioteca: filtros píldora y tarjetas redondeadas (el script `add_model.py` solo toca lo de dentro de los marcadores GRID/COUNT, sigue funcionando). ArquiLab: esquinas redondeadas en cajas e imágenes. `proyecto.html` (ficha) NO se tocó. Para una página nueva: enlazar `/css/marca.css`.
- **2026-11-22 (c):** **Fuera la Frunchy Sage de todo el sitio** (Domenica: "esta letra ya no debería estar en ninguna página"). Quitada de index, application, arquilab, proyectos, biblioteca, contacto y la ficha proyecto.html: `--serif` ahora apunta a Poppins, sin cursivas, y las frases que eran Frunchy tienen el tamaño recalibrado. `fonts/frunchysage.ttf` sigue en el repo pero no se carga. Ojo: `_meta/BRANDBOOK.html` todavía la muestra (no publicado; actualizar cuando toque).
- **2026-11-22 (d):** `BRANDBOOK.html` puesto al día: tipografía v4 = solo Poppins (700 mayúsculas en títulos, 300 en frases); Frunchy Sage fuera también del brand book.
- **2026-12-12:** **Skill `portafolio-pdf`** (`.claude/skills/portafolio-pdf/`): Doménica sube la captura de una oferta de trabajo → Claude elige proyectos, escribe los textos y genera **dos PDF** a medida: **portafolio** A4 apaisado (portada "Prepared for {empresa}", carta corta firmada, 3–5 proyectos, CV, contacto) y **CV** A4 vertical de 1 página. CV en `datos/perfil.json` (EN+ES); los proyectos se leen en vivo de `proyecto.html`. Las fichas de cada oferta se guardan en `_meta/portafolios/*.json` (los PDF no se suben al repo). Regla: textos en llano, sin muletillas de IA; el script avisa si se cuelan.
