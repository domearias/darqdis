#!/usr/bin/env node
// Genera el portafolio PDF y el CV PDF a medida para una oferta de trabajo.
//
//   node build.mjs <oferta.json> [--solo portafolio|cv] [--out base] [--preview carpeta]
//
// Salen dos archivos junto a la ficha: <base>-portafolio.pdf (A4 apaisado)
// y <base>-cv.pdf (A4 vertical, 1 página). Con --solo se genera uno solo.
//
// Lee: datos/perfil.json (CV), proyecto.html (objeto DATA = proyectos de la web)
// y datos/proyectos-extra.json (etiquetas + proyectos que no están en la web).
// La oferta (oferta.json) la escribe Claude a partir de la captura del anuncio.
// Con --preview guarda además un PNG por página
// para revisarlo, y siempre avisa si algún texto no cabe en su caja.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..');
const REPO = path.resolve(SKILL, '../../..');

// ---------- argumentos ----------
const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith('--')) {
  console.error('Uso: node build.mjs <oferta.json> [--solo portafolio|cv] [--out base] [--preview carpeta]');
  process.exit(2);
}
const flag = (n) => { const i = args.indexOf(n); return i > -1 ? args[i + 1] : null; };
const ofertaPath = path.resolve(args[0]);
const oferta = JSON.parse(fs.readFileSync(ofertaPath, 'utf8'));
const outBase = path.resolve(flag('--out') || ofertaPath).replace(/(-portafolio|-cv)?\.(json|pdf)$/i, '');
const solo = flag('--solo');
const previewDir = flag('--preview') ? path.resolve(flag('--preview')) : null;

const perfil = JSON.parse(fs.readFileSync(path.join(SKILL, 'datos/perfil.json'), 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(SKILL, 'datos/proyectos-extra.json'), 'utf8')).proyectos;

// ---------- proyectos: DATA de proyecto.html + extras ----------
function leerDataWeb() {
  const src = fs.readFileSync(path.join(REPO, 'proyecto.html'), 'utf8');
  const a = src.indexOf('var DATA = {');
  if (a < 0) throw new Error('No encuentro "var DATA = {" en proyecto.html');
  // recorre llaves (respetando strings) hasta cerrar el objeto
  let i = src.indexOf('{', a), depth = 0, q = null;
  for (; i < src.length; i++) {
    const c = src[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) break;
  }
  const objSrc = src.slice(src.indexOf('{', a), i + 1);
  return Function('"use strict"; return (' + objSrc + ');')();
}
const WEB = leerDataWeb();
function proyecto(slug) {
  const d = WEB[slug] || (extra[slug] && extra[slug].data);
  if (!d) throw new Error(`Proyecto desconocido: "${slug}". Disponibles: ${[...Object.keys(WEB), ...Object.keys(extra).filter(k => extra[k].data)].join(', ')}`);
  return { slug, ...d, tags: (extra[slug] || {}).tags || [], leadEn: (extra[slug] || {}).lead_en, roleEn: (extra[slug] || {}).role_en };
}

// ---------- textos ----------
const L = (oferta.idioma || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
const T = {
  en: { portfolio: 'Portfolio', preparedFor: 'Prepared for', why: 'Why me', lookingFor: 'You’re looking for', iBring: 'What I bring',
        work: 'Selected work', relevance: 'Why it matters for', experience: 'Experience', education: 'Education',
        capabilities: 'Capabilities', software: 'Software', languages: 'Languages', cv: 'Curriculum',
        talk: 'Let’s <em>talk.</em>', email: 'Email', phone: 'Phone', web: 'Web', linkedin: 'LinkedIn', instagram: 'Instagram',
        profile: 'Profile', selected: 'Selected projects', fullPortfolio: 'Full portfolio', cvTitle: 'Curriculum Vitae',
        months: ['January','February','March','April','May','June','July','August','September','October','November','December'] },
  es: { portfolio: 'Portafolio', preparedFor: 'Preparado para', why: 'Por qué yo', lookingFor: 'Buscáis', iBring: 'Lo que aporto',
        work: 'Proyectos seleccionados', relevance: 'Por qué importa para', experience: 'Experiencia', education: 'Formación',
        capabilities: 'Capacidades', software: 'Software', languages: 'Idiomas', cv: 'Currículum',
        talk: '¿<em>Hablamos?</em>', email: 'Email', phone: 'Teléfono', web: 'Web', linkedin: 'LinkedIn', instagram: 'Instagram',
        profile: 'Perfil', selected: 'Proyectos seleccionados', fullPortfolio: 'Portafolio completo', cvTitle: 'Currículum',
        months: ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'] },
}[L];

// Escapa todo y deja pasar solo <em>, <br> y &nbsp; (para resaltar palabras).
function h(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&(?!(nbsp|amp|lt|gt|quot|#\d+);)/g, '&amp;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/&lt;(\/?)em&gt;/g, '<$1em>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
}
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '');
const img = (rel) => {
  const p = path.isAbsolute(rel) ? rel : path.join(REPO, rel.replace(/^\//, ''));
  if (!fs.existsSync(p)) console.warn(`⚠ imagen no encontrada: ${rel}`);
  return pathToFileURL(p).href;
};

const hoy = new Date();
const fecha = oferta.fecha || (L === 'es' ? `${T.months[hoy.getMonth()]} ${hoy.getFullYear()}` : `${T.months[hoy.getMonth()]} ${hoy.getFullYear()}`);
const empresa = oferta.empresa || '';
const puesto = oferta.puesto || '';
const ACC = oferta.acento || '#5C2E26';

// ---------- páginas ----------
const proyectos = (oferta.proyectos || []).map((p) => (typeof p === 'string' ? { slug: p } : p)).map((p) => ({ ...proyecto(p.slug), pick: p }));
if (!proyectos.length) throw new Error('La oferta no tiene "proyectos".');
const portada = oferta.portada || proyectos[0].hero;

let pageNo = 0;
const chrome = (dark) => {
  pageNo++;
  return `<div class="hdr ${dark ? 'on-dark' : ''}"><span>${h(perfil.wordmark)}</span><span>${h(T.portfolio)} · ${h(empresa)}</span></div>
          <div class="ftr ${dark ? 'on-dark' : ''}"><span>${h(perfil.nombre)} · ${h(perfil.titulo[L])}</span><span>${String(pageNo).padStart(2, '0')}</span></div>`;
};

function pCover() {
  pageNo++;
  return `<section class="page cover">
    <div class="cover__img" style="background-image:url('${img(portada)}')"></div>
    <div class="cover__panel">
      <div class="cover__top">${h(perfil.wordmark)}</div>
      <div class="cover__mid">
        <p class="kicker">${h(T.portfolio)} · ${hoy.getFullYear()}</p>
        <p class="cover__role">${h(perfil.titulo[L])}</p>
      </div>
      <div class="cover__for" data-fit>
        <p class="label">${h(T.preparedFor)}</p>
        <p class="cover__company">${h(empresa)}</p>
        <p class="cover__job">${h(puesto)}</p>
        <p class="cover__date">${h(oferta.ciudad || perfil.ciudad)} · ${h(fecha)}</p>
      </div>
    </div>
    <div class="cover__band"><span>${h(perfil.nombre)}</span></div>
  </section>`;
}

function pWhy() {
  const encaje = (oferta.encaje || []).map((e) => `
      <div class="fit__row"><p class="fit__ask">${h(e.piden)}</p><p class="fit__give">${h(e.aporto)}</p></div>`).join('');
  return `<section class="page bone why">${chrome()}
    <div class="why__grid">
      <div class="why__photo"><img src="${img(perfil.retrato)}" alt=""></div>
      <div class="why__body">
        <p class="kicker">01 · ${h(T.why)}</p>
        <h1 class="why__title" data-fit>${h(oferta.titular || perfil.titulo[L])}</h1>
        <p class="why__intro" data-fit>${h(oferta.intro || perfil.resumen[L])}</p>
        ${encaje ? `<div class="fit" data-fit>
          <div class="fit__row fit__head"><p class="label">${h(T.lookingFor)}</p><p class="label">${h(T.iBring)}</p></div>${encaje}
        </div>` : ''}
      </div>
    </div>
  </section>`;
}

function pProject(p, idx) {
  const pick = p.pick || {};
  const all = [p.hero, ...(p.gallery || []).map((g) => (typeof g === 'string' ? g : g.src))].filter(Boolean);
  const imgs = (pick.imagenes && pick.imagenes.length ? pick.imagenes : all).slice(0, 3);
  const [big, ...thumbs] = imgs;
  const tone = idx % 2 ? 'beige' : 'bone';
  const meta = [L === 'es' ? p.type : (p.typeEn || p.type), p.locShort || p.loc, p.year].filter(Boolean).join(' · ');
  const lead = pick.lead || (L === 'es' ? p.conceptLead : (p.leadEn || ''));
  const texto = pick.texto || (L === 'es' ? p.conceptEs : p.conceptEn) || '';
  return `<section class="page ${tone} proj">${chrome()}
    <div class="proj__grid ${thumbs.length ? '' : 'solo'}">
      <div class="proj__media">
        <div class="proj__big" style="background-image:url('${img(big)}')"></div>
        ${thumbs.length ? `<div class="proj__thumbs">${thumbs.map((t) => `<div style="background-image:url('${img(t)}')"></div>`).join('')}</div>` : ''}
      </div>
      <div class="proj__text">
        <p class="proj__num">${String(idx + 1).padStart(2, '0')}</p>
        <p class="kicker">${h(T.work)}</p>
        <h2 class="proj__name">${h(p.name)}</h2>
        <p class="label proj__meta">${h(meta)}</p>
        ${p.role ? `<p class="proj__role">${h(L === 'es' ? p.role : (pick.rol || p.roleEn || plain(p.role)))}</p>` : ''}
        <div class="proj__copy" data-fit>
          ${lead ? `<p class="proj__lead">${h(lead)}</p>` : ''}
          <p class="proj__desc">${h(texto)}</p>
        </div>
        ${pick.porque ? `<div class="proj__why" data-fit><p class="label">${h(T.relevance)} ${h(empresa)}</p><p>${h(pick.porque)}</p></div>` : ''}
      </div>
    </div>
  </section>`;
}

function pCV(tone) {
  const ex = oferta.experiencia || {};
  let exp = perfil.experiencia.slice();
  if (ex.orden) exp = ex.orden.map((id) => exp.find((e) => e.id === id)).filter(Boolean);
  if (ex.ocultar) exp = exp.filter((e) => !ex.ocultar.includes(e.id));
  const caps = oferta.capacidades || perfil.capacidades[L];
  return `<section class="page ${tone} cv">${chrome()}
    <div class="cv__grid">
      <div>
        <p class="kicker">${h(T.cv)}</p>
        <h2 class="cv__h">${h(T.experience)}</h2>
        <div class="cv__list" data-fit>
          ${exp.map((e) => `<div class="cv__item">
            <p class="cv__when">${h(L === 'es' ? e.fechas_es : e.fechas)}<br>${h(e.ciudad)}</p>
            <div><p class="cv__role">${h(e.rol[L])}</p><p class="cv__org">${h(e.empresa)}</p>
            <p class="cv__desc">${h((ex.desc && ex.desc[e.id]) || e.desc[L])}</p></div>
          </div>`).join('')}
        </div>
      </div>
      <div class="cv__side" data-fit>
        <h2 class="cv__h">${h(T.education)}</h2>
        ${perfil.educacion.map((e) => `<div class="cv__item">
          <p class="cv__when">${h(e.fechas)}<br>${h(e.ciudad)}</p>
          <div><p class="cv__role">${h(e.titulo[L])}</p><p class="cv__org">${h(e.centro)} · ${h(e.nota[L])}</p></div>
        </div>`).join('')}
        <h2 class="cv__h">${h(T.capabilities)}</h2>
        <div class="chips">${caps.map((c) => `<span>${h(c)}</span>`).join('')}</div>
        <div class="cv__facts">
          <p><span class="label">${h(T.software)}</span>${h(perfil.software.join(' · '))}</p>
          <p><span class="label">${h(T.languages)}</span>${h(perfil.idiomas[L].join(' · '))}</p>
          <p class="cv__extra">${h(perfil.extra[L])}</p>
        </div>
      </div>
    </div>
  </section>`;
}

function pBack() {
  const c = perfil.contacto;
  const tel = c.telefono.replace(/\s/g, '');
  const rows = [
    [T.email, `<a href="mailto:${c.email}">${h(c.email)}</a>`],
    [T.phone, `<a href="tel:${tel}">${h(c.telefono)}</a>`],
    [T.web, `<a href="https://${c.web}">${h(c.web)}</a>`],
    [T.linkedin, `<a href="https://www.${c.linkedin}">${h(c.linkedin)}</a>`],
    [T.instagram, `<a href="https://instagram.com/${c.instagram.replace('@', '')}">${h(c.instagram)}</a>`],
  ];
  return `<section class="page dark back">${chrome(true)}
    <div class="back__grid">
      <div>
        <h2 class="back__title">${T.talk}</h2>
        <p class="back__msg" data-fit>${h(oferta.cierre || '')}</p>
      </div>
      <div class="back__rows">${rows.map(([k, v]) => `<div class="back__row"><span class="label">${h(k)}</span>${v}</div>`).join('')}</div>
    </div>
    <div class="back__band"><span>${h(perfil.nombre)}</span></div>
  </section>`;
}

// ---------- HTML ----------
const font = (f) => pathToFileURL(path.join(SKILL, 'fonts', f)).href;
const fontsCss = `
@font-face{font-family:P;font-weight:300;src:url('${font('Poppins-Light.ttf')}')}
@font-face{font-family:P;font-weight:400;src:url('${font('Poppins-Regular.ttf')}')}
@font-face{font-family:P;font-weight:500;src:url('${font('Poppins-Medium.ttf')}')}
@font-face{font-family:P;font-weight:600;src:url('${font('Poppins-SemiBold.ttf')}')}
@font-face{font-family:P;font-weight:700;src:url('${font('Poppins-Bold.ttf')}')}`;
const css = fontsCss + `
@page{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--bone:#FAFAF7;--beige:#F0EDE6;--panel:#ECE6DC;--esp:#1A1714;--ink:#111009;--soft:#3D3830;--acc:${ACC};--olive:#6E6A4D;--r:5mm}
html,body{background:#FAFAF7}
body{font-family:P,sans-serif;font-weight:300;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always;break-after:page;padding:17mm 15mm 15mm}
.page:last-child{page-break-after:auto}
.bone{background:var(--bone)} .beige{background:var(--beige)} .dark{background:var(--esp);color:var(--bone)}
em{font-style:normal;color:var(--acc)}
.dark em{color:#D8BFA9}
.kicker,.label{font-weight:500;font-size:6.6pt;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
.kicker{color:var(--acc);display:flex;align-items:center;gap:3mm}
.kicker::before{content:"";width:8mm;height:.3mm;background:currentColor}
.dark .label{color:#BDB3A6}
.hdr,.ftr{position:absolute;left:15mm;right:15mm;display:flex;justify-content:space-between;font-size:6.4pt;font-weight:400;letter-spacing:.06em;color:var(--soft)}
.hdr{top:7mm} .ftr{bottom:6mm}
.on-dark{color:#BDB3A6}
h1,h2,.cover__band,.back__band{font-weight:700;text-transform:uppercase;letter-spacing:-.02em;line-height:.98}

/* portada */
.cover{padding:0;display:grid;grid-template-columns:172mm 1fr;grid-template-rows:1fr 44mm;background:var(--panel)}
.cover__img{background:center/cover no-repeat}
.cover__panel{padding:12mm 12mm 10mm;display:flex;flex-direction:column;justify-content:space-between}
.cover__top{font-weight:500;font-size:9pt;letter-spacing:.02em}
.cover__role{font-weight:300;font-size:13pt;margin-top:3mm}
.cover__company{font-weight:700;font-size:25pt;text-transform:uppercase;letter-spacing:-.02em;line-height:1;margin-top:2mm;color:var(--acc)}
.cover__job{font-weight:400;font-size:11pt;margin-top:2mm;line-height:1.3}
.cover__date{font-size:7.5pt;margin-top:4mm;color:var(--soft)}
.cover__for{overflow:hidden;max-height:70mm}
.cover__band{grid-column:1/-1;background:var(--esp);color:var(--bone);display:flex;align-items:center;padding:0 12mm;font-size:62pt;white-space:nowrap}

/* por qué yo */
.why__grid{display:grid;grid-template-columns:82mm 1fr;gap:12mm;height:178mm}
.why__photo{background:var(--panel);border-radius:var(--r);overflow:hidden;display:flex;align-items:flex-end;justify-content:center}
.why__photo img{width:100%;height:100%;object-fit:cover;object-position:50% 15%}
.why__body{display:flex;flex-direction:column;min-height:0}
.why__title{font-size:26pt;line-height:1.06;margin-top:5mm;max-height:58mm;overflow:hidden}
.why__intro{font-size:9.6pt;line-height:1.55;margin-top:5mm;max-width:150mm;max-height:36mm;overflow:hidden;color:var(--soft)}
.fit{margin-top:auto;overflow:hidden;max-height:82mm}
.fit__row{display:grid;grid-template-columns:1fr 1.35fr;gap:8mm;padding:2.6mm 0;border-top:.25mm solid #CFC7BB}
.fit__head{border-top:0;padding-bottom:1.5mm}
.fit__ask{font-weight:500;font-size:8.6pt;line-height:1.35}
.fit__give{font-size:8.6pt;line-height:1.45;color:var(--soft)}

/* proyecto */
.proj__grid{display:grid;grid-template-columns:1fr 84mm;gap:10mm;height:178mm}
.proj__media{display:grid;grid-template-rows:1fr 50mm;gap:4mm;min-height:0}
.solo .proj__media{grid-template-rows:1fr}
.proj__big,.proj__thumbs>div{background:center/cover no-repeat;border-radius:var(--r)}
.proj__thumbs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4mm}
.proj__text{display:flex;flex-direction:column;min-height:0}
.proj__num{font-weight:700;font-size:40pt;line-height:.9;color:var(--acc);letter-spacing:-.03em;margin-bottom:4mm}
.proj__name{font-size:24pt;margin-top:3mm}
.proj__meta{margin-top:3mm}
.proj__role{font-size:7.6pt;margin-top:1.5mm;color:var(--soft)}
.proj__copy{margin-top:6mm;overflow:hidden;flex:1 1 auto;min-height:0}
.proj__lead{font-weight:400;font-size:11pt;line-height:1.35}
.proj__desc{font-size:8.6pt;line-height:1.6;margin-top:3mm;color:var(--soft)}
.proj__why{margin-top:5mm;background:var(--panel);border-radius:var(--r);padding:5mm;max-height:62mm;overflow:hidden;flex:0 0 auto}
.beige .proj__why{background:var(--bone)}
.proj__why p:last-child{font-size:8.4pt;line-height:1.5;margin-top:2mm}
.proj__why .label{color:var(--acc)}

/* cv */
.cv__grid{display:grid;grid-template-columns:1.3fr 1fr;gap:14mm;height:178mm}
.cv__grid>div{min-height:0;overflow:hidden}
.cv__h{font-size:13pt;margin:5mm 0 3mm}
.cv__side .cv__h:first-child{margin-top:8.5mm}
.cv__item{display:grid;grid-template-columns:22mm 1fr;gap:4mm;padding:2.4mm 0;border-top:.25mm solid #CFC7BB}
.cv__when{font-size:6.8pt;line-height:1.45;color:var(--soft);font-weight:400}
.cv__role{font-weight:600;font-size:8.6pt;line-height:1.3}
.cv__org{font-size:7.4pt;color:var(--acc);font-weight:500;margin-top:.5mm}
.cv__desc{font-size:7.6pt;line-height:1.5;margin-top:1mm;color:var(--soft)}
.chips{display:flex;flex-wrap:wrap;gap:1.8mm}
.chips span{border:.25mm solid #BDB3A6;border-radius:99px;padding:1.1mm 3mm;font-size:7pt;font-weight:400}
.cv__facts{margin-top:5mm;display:grid;gap:2.5mm;font-size:7.8pt;line-height:1.45}
.cv__facts .label{display:block;margin-bottom:.6mm}
.cv__extra{color:var(--soft);font-style:normal}

/* contraportada */
.back{display:flex;flex-direction:column;padding-bottom:0}
.back__grid{display:grid;grid-template-columns:1.2fr 1fr;gap:14mm;flex:1;align-items:center}
.back__title{font-size:58pt}
.back__msg{font-size:10pt;line-height:1.55;margin-top:7mm;max-width:120mm;color:#D9D2C7;max-height:50mm;overflow:hidden}
.back__row{display:grid;grid-template-columns:28mm 1fr;padding:3.2mm 0;border-top:.25mm solid #3A342E;font-size:10pt;font-weight:400}
.back__row a{color:var(--bone);text-decoration:none}
.back__band{margin:0 -15mm;border-top:.25mm solid #3A342E;padding:6mm 15mm 16mm;font-size:62pt;color:#2E2924;white-space:nowrap}
`;

// ---------- CV (A4 vertical, 1 página) ----------
function cvDoc() {
  const c = perfil.contacto;
  const tel = c.telefono.replace(/\s/g, '');
  const ex = oferta.experiencia || {};
  const cvo = oferta.cv || {};
  let exp = perfil.experiencia.slice();
  if (ex.orden) exp = ex.orden.map((id) => exp.find((e) => e.id === id)).filter(Boolean);
  if (ex.ocultar) exp = exp.filter((e) => !ex.ocultar.includes(e.id));
  const caps = oferta.capacidades || perfil.capacidades[L];
  const perfilTxt = cvo.perfil || perfil.resumen[L];
  const sel = proyectos.map((p) => ({
    name: plain(p.name),
    meta: [L === 'es' ? p.type : (p.typeEn || p.type), (p.loc || '').split(',')[0], p.year].filter(Boolean).join(' · '),
  }));
  const body = `<section class="page cvp">
    <header class="cvp__head">
      <div class="cvp__id">
        <p class="kicker">${h(T.cvTitle)}</p>
        <h1 class="cvp__name">${h(perfil.nombre)}</h1>
        <p class="cvp__title">${h(perfil.titulo[L])}</p>
        <p class="cvp__contact">
          <a href="mailto:${c.email}">${h(c.email)}</a><span>·</span><a href="tel:${tel}">${h(c.telefono)}</a><span>·</span>${h(oferta.ciudad_cv || perfil.ciudad)}<br>
          <a href="https://${c.web}">${h(c.web)}</a><span>·</span><a href="https://www.${c.linkedin}">${h(c.linkedin)}</a><span>·</span>${h(c.instagram)}
        </p>
        ${empresa ? `<p class="label cvp__for">${h(T.preparedFor)} ${h(empresa)}${puesto ? ' · ' + h(puesto) : ''}</p>` : ''}
      </div>
      <div class="cvp__photo"><img src="${img(perfil.retrato)}" alt=""></div>
    </header>
    <div class="cvp__body">
      <div class="cvp__profile" data-fit><p class="label">${h(T.profile)}</p><p>${h(perfilTxt)}</p></div>
      <div class="cvp__cols">
        <div class="cvp__main" data-fit>
          <h2 class="cvp__h">${h(T.experience)}</h2>
          ${exp.map((e) => {
            const pts = (ex.puntos && ex.puntos[e.id]) || (e.puntos && e.puntos[L]) || [(ex.desc && ex.desc[e.id]) || e.desc[L]];
            return `<div class="cvp__job">
              <div class="cvp__jobhead"><p class="cvp__role">${h(e.rol[L])} <span>· ${h(e.empresa)}</span></p><p class="cvp__when">${h(L === 'es' ? e.fechas_es : e.fechas)} · ${h(e.ciudad)}</p></div>
              <ul>${pts.map((t) => `<li>${h(t)}</li>`).join('')}</ul>
            </div>`;
          }).join('')}
          <h2 class="cvp__h">${h(T.education)}</h2>
          ${perfil.educacion.map((e) => `<div class="cvp__job">
            <div class="cvp__jobhead"><p class="cvp__role">${h(e.titulo[L])}</p><p class="cvp__when">${h(e.fechas)} · ${h(e.ciudad)}</p></div>
            <p class="cvp__org">${h(e.centro)} · ${h(e.nota[L])}</p>
          </div>`).join('')}
        </div>
        <aside class="cvp__side" data-fit>
          <h2 class="cvp__h">${h(T.capabilities)}</h2>
          <ul class="cvp__caps">${caps.map((x) => `<li>${h(x)}</li>`).join('')}</ul>
          <h2 class="cvp__h">${h(T.software)}</h2>
          <p class="cvp__small">${h(perfil.software.join(' · '))}</p>
          <h2 class="cvp__h">${h(T.languages)}</h2>
          <p class="cvp__small">${perfil.idiomas[L].map(h).join('<br>')}</p>
          <h2 class="cvp__h">${h(T.selected)}</h2>
          ${sel.map((p) => `<p class="cvp__proj"><b>${h(p.name)}</b><br>${h(p.meta)}</p>`).join('')}
          <p class="cvp__small cvp__more">${h(T.fullPortfolio)}: <a href="https://darqdis.com/proyectos">darqdis.com/proyectos</a></p>
          <p class="cvp__small cvp__extra">${h(perfil.extra[L])}</p>
        </aside>
      </div>
    </div>
  </section>`;
  const cssCV = fontsCss + `
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
:root{--bone:#FAFAF7;--panel:#ECE6DC;--ink:#111009;--soft:#3D3830;--acc:${ACC};--line:#D5CDC1}
html,body{background:var(--bone)}
body{font-family:P,sans-serif;font-weight:300;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
em{font-style:normal;color:var(--acc)}
.page{width:210mm;height:297mm;overflow:hidden;position:relative;display:flex;flex-direction:column;background:var(--bone)}
.kicker,.label{font-weight:500;font-size:6.4pt;letter-spacing:.18em;text-transform:uppercase;color:var(--soft)}
.kicker{color:var(--acc);display:flex;align-items:center;gap:3mm}
.kicker::before{content:"";width:8mm;height:.3mm;background:currentColor}
.cvp__head{background:var(--panel);padding:13mm 14mm 10mm;display:grid;grid-template-columns:1fr 34mm;gap:10mm;align-items:end}
.cvp__name{font-weight:700;text-transform:uppercase;letter-spacing:-.02em;font-size:30pt;line-height:1.02;margin-top:3.5mm}
.cvp__title{font-size:11.5pt;font-weight:300;margin-top:1.5mm}
.cvp__contact{font-size:7.6pt;line-height:1.75;margin-top:4mm;font-weight:400}
.cvp__contact span{margin:0 1.8mm;color:#9C9286}
.cvp__for{margin-top:3.5mm;color:var(--acc)}
.cvp__photo{height:44mm;border-radius:4mm;overflow:hidden;background:#E2DACD}
.cvp__photo img{width:100%;height:100%;object-fit:cover;object-position:50% 0;transform:scale(2.1) translate(8%,2%);transform-origin:44% 14%}
.cvp__body{padding:8mm 14mm 9mm;display:flex;flex-direction:column;flex:1;min-height:0}
.cvp__profile{max-height:34mm;overflow:hidden}
.cvp__profile p:last-child{font-size:9pt;line-height:1.55;margin-top:1.8mm}
.cvp__cols{display:grid;grid-template-columns:1fr 57mm;gap:9mm;flex:1;min-height:0;margin-top:5mm}
.cvp__main,.cvp__side{min-height:0;overflow:hidden}
.cvp__h{font-weight:700;text-transform:uppercase;letter-spacing:-.01em;font-size:10pt;padding-bottom:1.6mm;border-bottom:.3mm solid var(--ink);margin:4.5mm 0 2.4mm}
.cvp__main .cvp__h:first-child,.cvp__side .cvp__h:first-child{margin-top:0}
.cvp__job{padding:1.6mm 0 2.2mm;border-bottom:.25mm solid var(--line)}
.cvp__job:last-of-type{border-bottom:0}
.cvp__jobhead{display:flex;justify-content:space-between;gap:4mm;align-items:baseline}
.cvp__role{font-weight:600;font-size:8.6pt;line-height:1.3}
.cvp__role span{font-weight:500;color:var(--acc)}
.cvp__when{font-size:6.9pt;color:var(--soft);white-space:nowrap;font-weight:400}
.cvp__org{font-size:7.6pt;color:var(--acc);font-weight:500;margin-top:.6mm}
.cvp__job ul{margin-top:1.1mm;padding-left:3.2mm}
.cvp__job li{font-size:7.7pt;line-height:1.5;color:var(--soft)}
.cvp__job li::marker{color:var(--acc)}
.cvp__caps{list-style:none}
.cvp__caps li{font-size:7.3pt;line-height:1.3;padding:.75mm 0;border-bottom:.25mm solid var(--line)}
.cvp__small{font-size:7.6pt;line-height:1.55}
.cvp__proj{font-size:7.2pt;line-height:1.4;color:var(--soft);margin-bottom:1.6mm}
.cvp__proj b{font-weight:600;color:var(--ink);font-size:7.8pt}
.cvp__more{margin-top:2.4mm}
.cvp__more a{color:var(--acc);font-weight:500}
.cvp__extra{margin-top:3mm;color:var(--soft)}
`;
  return `<!doctype html><html lang="${L}"><head><meta charset="utf-8"><title>${h(perfil.nombre)} · CV · ${h(empresa)}</title><style>${cssCV}</style></head><body>${body}</body></html>`;
}

// ---------- documentos ----------
const docs = [];
if (solo !== 'cv') {
  const pages = [pCover(), pWhy(), ...proyectos.map(pProject)];
  pages.push(pCV(proyectos.length % 2 ? 'beige' : 'bone'), pBack());
  docs.push({
    tipo: 'portafolio', out: `${outBase}-portafolio.pdf`, vw: 1123, vh: 794,
    html: `<!doctype html><html lang="${L}"><head><meta charset="utf-8"><title>${h(perfil.nombre)} · ${h(T.portfolio)} · ${h(empresa)}</title><style>${css}</style></head><body>${pages.join('\n')}</body></html>`,
  });
}
if (solo !== 'portafolio') docs.push({ tipo: 'cv', out: `${outBase}-cv.pdf`, vw: 794, vh: 1123, html: cvDoc() });

// ---------- render ----------
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Falta Playwright: npm i -g playwright && npx playwright install chromium'); process.exit(1); }

fs.mkdirSync(path.dirname(outBase), { recursive: true });
const browser = await chromium.launch();
let algunAviso = false;
for (const d of docs) {
  const htmlPath = d.out.replace(/\.pdf$/i, '.html');
  fs.writeFileSync(htmlPath, d.html);
  const page = await browser.newPage({ viewport: { width: d.vw, height: d.vh } });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  // avisos de texto que no cabe
  const overflows = await page.evaluate(() => [...document.querySelectorAll('[data-fit]')]
    .filter((el) => { const tol = Math.max(3, parseFloat(getComputedStyle(el).fontSize) * 0.4); return el.scrollHeight > el.clientHeight + tol || el.scrollWidth > el.clientWidth + tol; })
    .map((el) => {
      const pg = [...document.querySelectorAll('.page')].indexOf(el.closest('.page')) + 1;
      return `página ${pg}: .${el.className.split(' ')[0]} (${el.scrollHeight}px de ${el.clientHeight}px) «${el.textContent.trim().slice(0, 50)}…»`;
    }));
  const anchoBanda = await page.evaluate(() => [...document.querySelectorAll('.cover__band span,.back__band span')]
    .some((s) => s.getBoundingClientRect().right > document.querySelector('.page').getBoundingClientRect().right));
  if (anchoBanda) overflows.push('el nombre de la banda no cabe a lo ancho');

  await page.pdf({ path: d.out, preferCSSPageSize: true, printBackground: true });
  const n = await page.$$eval('.page', (els) => els.length);
  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
    const els = await page.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(previewDir, `${d.tipo}-p${String(i + 1).padStart(2, '0')}.png`) });
  }
  await page.close();
  fs.unlinkSync(htmlPath);

  const kb = Math.round(fs.statSync(d.out).size / 1024);
  console.log(`✓ ${d.tipo.toUpperCase()}: ${d.out} (${n} página${n > 1 ? 's' : ''}, ${kb} KB)`);
  if (overflows.length) {
    algunAviso = true;
    console.log(`⚠ ${d.tipo}: textos que no caben (acórtalos en la ficha y vuelve a generar):`);
    overflows.forEach((o) => console.log('  - ' + o));
  }
}
await browser.close();
if (previewDir) console.log(`✓ Vistas previas: ${previewDir}`);
if (!algunAviso) console.log('✓ Todos los textos caben.');
