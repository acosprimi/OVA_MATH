// Verifica la existencia/disponibilidad de los recursos externos (requiere internet). No se ejecuta en el OVA ni en `npm test`.
import { VIDEOS, EXTERNOS, LECTURAS_EXT, urlVideo } from '../src/contenido/Recursos';
const out: string[] = [];
const ua = { headers: { 'user-agent': 'Mozilla/5.0 (SinuQuest verificador)' }, signal: AbortSignal.timeout(20000) } as RequestInit;
for (const v of VIDEOS) {
  try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(urlVideo(v.id))}`, ua); const j = r.ok ? await r.json() as { title: string; author_name: string } : null;
    out.push(`VIDEO ${v.id} · oEmbed ${r.status}${j ? ` · título ${j.title === v.titulo ? 'COINCIDE' : 'DIFIERE: ' + j.title} · canal ${j.author_name === v.canal ? 'COINCIDE' : 'DIFIERE: ' + j.author_name}` : ' ✗ NO DISPONIBLE/INCRUSTABLE'}`); } catch (e) { out.push(`VIDEO ${v.id} · sin verificar (${String(e).slice(0, 60)})`); }
}
for (const x of [...EXTERNOS.map((e) => ({ id: e.id, url: e.embed ?? e.url, alt: e.url })), ...LECTURAS_EXT.map((l) => ({ id: l.id, url: l.url, alt: l.url }))]) {
  try { const r = await fetch(x.url, ua); const xfo = r.headers.get('x-frame-options'), csp = r.headers.get('content-security-policy')?.match(/frame-ancestors[^;]*/)?.[0];
    out.push(`${x.id} · HTTP ${r.status}${xfo ? ` · X-Frame-Options: ${xfo}` : ''}${csp ? ` · ${csp}` : ''}`); } catch (e) { out.push(`${x.id} · sin verificar (${String(e).slice(0, 60)})`); }
}
console.log(out.join('\n'));
