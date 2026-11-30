#!/usr/bin/env node
// Inspección estática del HTML autónomo (Documento 4 §14, Protocolo de pruebas §8).
// ERROR  = dependencia externa segura (bloquea la entrega).
// REVISAR = patrón que podría generar una solicitud; requiere revisión humana.
// Esto NO demuestra funcionamiento offline: complementar con scripts/offline-run.mjs y prueba en Android.
import { readFileSync, statSync } from 'node:fs';

const NAMESPACES = [/^https?:\/\/www\.w3\.org\//];
// Enlaces COMPLEMENTARIOS activados voluntariamente por la persona (vídeos, actividades y lecturas externas del Centro de conocimiento).
// No son dependencias de ejecución: nada se solicita al iniciar y el OVA funciona sin ellos. Se listan aparte para que la auditoría los distinga.
export const COMPLEMENTARIOS = [/^https?:\/\/(www\.)?(youtube(-nocookie)?\.com|youtu\.be)\//i, /^https?:\/\/(www\.|es\.)?(h5p\.org|educaplay\.com)\//i, /^https?:\/\/(www\.)?geogebra\.org\//i, /^https?:\/\/phet\.colorado\.edu\//i,
  /^https?:\/\/es\.wikipedia\.org\//i, /^https?:\/\/(www\.)?(proyectodescartes\.org|apuntesmareaverde\.org\.es)\//i, /^https?:\/\/espanol\.libretexts\.org\//i];

export function inspect(html) {
  const errors = [];
  const review = [];
  const complementarios = [];
  const add = (list, msg) => { if (!list.includes(msg)) list.push(msg); };

  const isInline = (u) => /^(data:|blob:|#)/i.test(u.trim());
  for (const m of html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']?([^"'\s>]+)/gi)) add(errors, `<script src="${m[1]}">`);
  for (const m of html.matchAll(/<link\b[^>]*\bhref\s*=\s*["']?([^"'\s>]+)[^>]*>/gi)) {
    if (!isInline(m[1])) add(errors, `<link href="${m[1]}">`);
  }
  for (const m of html.matchAll(/<(img|source|audio|video|iframe|embed|object|track)\b[^>]*\b(?:src|data)\s*=\s*["']?([^"'\s>]+)/gi)) {
    if (!isInline(m[2])) add(errors, `<${m[1].toLowerCase()} src="${m[2].slice(0, 80)}">`);
  }
  // CSS: solo bloques <style> y atributos style="" (si no, `url(` del JS minificado daría falsos positivos).
  const css = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).concat(
    [...html.matchAll(/\bstyle\s*=\s*"([^"]*)"/gi)].map((m) => m[1]));
  for (const block of css) {
    for (const m of block.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)/gi)) add(errors, `@import ${m[1]}`);
    for (const m of block.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      if (!isInline(m[1])) add(errors, `CSS url(${m[1].slice(0, 80)})`);
    }
  }
  for (const m of html.matchAll(/\b(?:https?|wss?|ftp):\/\/[^\s"'`<>)\\]+/gi)) {
    if (NAMESPACES.some((re) => re.test(m[0]))) continue;
    if (COMPLEMENTARIOS.some((re) => re.test(m[0]))) add(complementarios, m[0].slice(0, 110)); else add(review, `URL literal: ${m[0].slice(0, 90)}`);
  }
  const risky = [
    [/\bnew\s+Worker\s*\(/, 'new Worker('],
    [/\bnew\s+SharedWorker\s*\(/, 'new SharedWorker('],
    [/serviceWorker\s*\.\s*register/, 'serviceWorker.register'],
    [/\bimportScripts\s*\(/, 'importScripts('],
    [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
    [/\bfetch\s*\(/, 'fetch('],
    [/\bimport\s*\(\s*["'`]\.{0,2}\//, 'import() relativo'],
    [/\bnew\s+WebSocket\s*\(/, 'new WebSocket('],
    [/\bsendBeacon\s*\(/, 'sendBeacon('],
    [/\bnew\s+EventSource\s*\(/, 'new EventSource('],
  ];
  for (const [re, label] of risky) if (re.test(html)) add(review, `Uso de ${label}`);
  if (/<script\b[^>]*type\s*=\s*["']?module/i.test(html)) add(review, 'Script type="module" (comprobar que abre en file:// del navegador objetivo)');
  return { errors, review, complementarios };
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  const file = process.argv[2];
  if (!file) { console.error('Uso: node scripts/check-standalone.mjs <archivo.html>'); process.exit(2); }
  const html = readFileSync(file, 'utf8');
  const { errors, review, complementarios } = inspect(html);
  console.log(`HTML: ${file}\nTamaño: ${(statSync(file).size / 1024).toFixed(1)} KiB`);
  console.log(`Dependencias OBLIGATORIAS de ejecución (ERROR): ${errors.length}`);
  errors.forEach((e) => console.log('  - ' + e));
  console.log(`Patrones a revisar: ${review.length}`);
  review.forEach((e) => console.log('  - ' + e));
  console.log(`Enlaces COMPLEMENTARIOS (requieren internet, se activan solo a petición; no bloquean nada): ${complementarios.length}`);
  complementarios.forEach((e) => console.log('  · ' + e));
  console.log(errors.length ? 'Estado: FALLIDO' : 'Estado: SIN DEPENDENCIAS EXTERNAS ESTÁTICAS (no prueba offline)');
  process.exit(errors.length ? 1 : 0);
}
