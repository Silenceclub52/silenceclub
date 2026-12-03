#!/usr/bin/env python3
"""Monta public/beauty/index.html a partir de beauty.css, body.html y beauty.js (uso: python3 tools/beauty/build.py).
- Duplica las reglas oscuras (/*@DARK ... @DARK*/) en los dos sitios que pide CLAUDE.md.
- Las dudas salen de una sola lista: el HTML visible y el JSON-LD FAQPage son idénticos."""
import json, re, html, os
B = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(B))
OUT = os.path.join(ROOT, 'public/beauty/index.html')
HOME = os.path.join(ROOT, 'public/index.html')

# El logo (letras vectorizadas) y el selector claro/oscuro salen de la home: así no hay dos copias que mantener
home = [l.strip() for l in open(HOME).read().split('\n')]
scdefs = next(l for l in home if l.startswith('<svg class="sc-defs"'))
theme = next(l for l in home if l.startswith('<span class="sc-theme"'))

TITLE = 'Negocio digital para estudios de micropigmentación · Silence Club'
DESC = ('Entornos digitales para estudios de micropigmentación: clientas desde Google e IA, '
        'un chat que resuelve dudas, citas con señal y datos. Caso real: Bela.')
URL = 'https://silenceclub.es/beauty/'
OG = 'https://silenceclub.es/img/og-beauty-2026.jpg'
OG_ALT = 'Silence Club Beauty. Construimos entornos digitales para tu ecosistema de micropigmentación.'

FAQ = [
 ('¿Necesito saber de marketing?',
  'No. Te lo explicamos sin tecnicismos y lo construimos nosotros. Tú decides con datos claros y sigues a lo tuyo: micropigmentar.'),
 ('Ya tengo Instagram, ¿no es suficiente?',
  'Instagram está bien para enseñar tu trabajo, pero es un solo canal y el más saturado: si dejas de publicar, desapareces. Una web, Google y las IA te traen clientas que ya buscan reservar, aunque ese día no publiques.'),
 ('Uso Booksy (u otra app de reservas), ¿tengo que dejarla?',
  'No. La conectamos a tu web para que reserven sin salir de ella, como hicimos con Bela. Si más adelante quieres tu propia agenda y tu pasarela de pago, las montamos.'),
 ('¿El chat es un robot con IA?',
  'No. Responde con tus palabras lo que tú le has enseñado, sin inventarse nada. Vemos qué preguntan tus clientas y en qué se atascan, y lo vamos ampliando. Cuando hace falta una persona, abre tu WhatsApp con el mensaje ya escrito.'),
 ('Acabo de terminar mi formación, ¿no es pronto?',
  'Es el mejor momento: empiezas con la base hecha en lugar de arreglarla dentro de dos años. Empezamos por lo imprescindible y crecemos contigo.'),
 ('¿Trabajáis fuera de Valencia?',
  'Sí. Trabajamos en remoto con estudios de toda España. Tenemos proyectos en Valencia, Mallorca y Huesca.'),
 ('¿Cuánto cuesta?',
  'Depende de lo que ya tengas y de por dónde empecemos. Por eso lo primero es el diagnóstico, que es gratis: te decimos qué haríamos y cuánto cuesta antes de que decidas nada.'),
]

I = {
 'HD': '<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5 .6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor"/></svg>',
 'DOT': '<svg class="dot" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5 .6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor"/></svg>',
 'CHK': '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M6.5 10.2l2.4 2.4 4.6-5"/></svg>',
 'GO': '<svg class="go" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>',
 'ARR': '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>',
 'SP': '<path d="M0-10C.9-2.6 2.6-.9 10 0 2.6.9.9 2.6 0 10-.9 2.6-2.6.9-10 0-2.6-.9-.9-2.6 0-10Z"/>',
 'SPARK': '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.8l1.6 5.6L16.2 9l-5.6 1.6L9 16.2l-1.6-5.6L1.8 9l5.6-1.6z"/></svg>',
 'OK': '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7"/></svg>',
 'X': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7"/></svg>',
 'STAR': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.2 3.9L11.2 6 7.2 7.3 6 11.2 4.8 7.3.8 6l4-1.3z"/></svg>',
}

css = open(os.path.join(B, 'beauty.css')).read()
def dark(m, wrap_media, wrap_plain):
    rules = m.group(1).strip()
    a = rules.replace(':R', ':root:not([data-theme=light])')
    b = rules.replace(':R', ':root[data-theme=dark]')
    ind = lambda s: '\n'.join('  ' + l for l in s.split('\n'))
    out = wrap_media + '{\n' + ind(a) + '\n}\n'
    out += (wrap_plain + '{\n' + ind(b) + '\n}\n') if wrap_plain else b + '\n'
    return out
css = re.sub(r'/\*@DARK\n(.*?)@DARK\*/', lambda m: '/* Modo oscuro: sigue al sistema salvo que el selector fuerce uno (data-theme en <html>). Cada regla, dos veces */\n'
             + dark(m, '@media (prefers-color-scheme:dark)', None), css, flags=re.S)
css = re.sub(r'/\*@DARKM\n(.*?)@DARKM\*/', lambda m: dark(m, '@media (prefers-color-scheme:dark) and (max-width:900px)', '@media (max-width:900px)'), css, flags=re.S)
assert ':R' not in css

body = open(os.path.join(B, 'body.html')).read()
faq_html = '\n'.join('      <details><summary>%s<i aria-hidden="true"></i></summary><p>%s</p></details>' % (html.escape(q, False), html.escape(a, False)) for q, a in FAQ)
body = body.replace('{{SCDEFS}}', scdefs).replace('{{THEME}}', theme).replace('{{FAQ}}', faq_html)
for k, v in I.items():
    body = body.replace('{{%s}}' % k, v)
left = re.findall(r'\{\{\w+\}\}', body)
assert not left, left

js = open(os.path.join(B, 'beauty.js')).read()

ld = {"@context": "https://schema.org", "@graph": [
  {"@type": "ProfessionalService", "@id": "https://silenceclub.es/#silenceclub", "name": "Silence Club", "url": "https://silenceclub.es/",
   "email": "info@silenceclub.es", "telephone": "+34685775581", "logo": "https://silenceclub.es/icon-512.png", "slogan": "Primero, silencio."},
  {"@type": "Service", "@id": URL + "#servicio", "name": "Negocio digital para estudios de micropigmentación",
   "serviceType": "Web, captación, chat de dudas, reservas con señal, fidelización y medición para estudios de belleza y micropigmentación",
   "description": DESC, "url": URL, "provider": {"@id": "https://silenceclub.es/#silenceclub"},
   "areaServed": {"@type": "Country", "name": "España"},
   "audience": {"@type": "BusinessAudience", "name": "Micropigmentadoras, artistas PMU y estudios de belleza"},
   "offers": {"@type": "Offer", "name": "Diagnóstico digital de tu estudio", "price": "0", "priceCurrency": "EUR"}},
  {"@type": "FAQPage", "@id": URL + "#dudas", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
  {"@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Silence Club", "item": "https://silenceclub.es/"},
    {"@type": "ListItem", "position": 2, "name": "Beauty", "item": URL}]}
]}

head = '''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="theme-color" content="#F4F0ED" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#100B0E" media="(prefers-color-scheme: dark)">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>/* Modo elegido con el selector ("modo|modo del sistema al elegirlo"): vale mientras el sistema no cambie */
try{var t=(localStorage.getItem('sc-theme')||'').split('|'),s=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
if((t[0]==='light'||t[0]==='dark')&&t[1]===s)document.documentElement.setAttribute('data-theme',t[0]);else localStorage.removeItem('sc-theme');}catch(e){}</script>
<title>%(t)s</title>
<meta name="description" content="%(d)s">
<meta name="author" content="Jorge · Silence Club">
<meta name="application-name" content="Silence Club">
<meta name="apple-mobile-web-app-title" content="Silence Club">
<link rel="canonical" href="%(u)s">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="Silence Club">
<meta property="og:url" content="%(u)s">
<meta property="og:title" content="%(t)s">
<meta property="og:description" content="%(d)s">
<meta property="og:image" content="%(og)s">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="%(oa)s">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(t)s">
<meta name="twitter:description" content="%(d)s">
<meta name="twitter:image" content="%(og)s">
<meta name="twitter:image:alt" content="%(oa)s">
<script type="application/ld+json">%(ld)s</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,100;1,9..144,300..600,100&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet">
''' % {'t': html.escape(TITLE), 'd': html.escape(DESC), 'u': URL, 'og': OG, 'oa': html.escape(OG_ALT), 'ld': json.dumps(ld, ensure_ascii=False)}

doc = head + '<style>\n' + css.strip() + '\n</style>\n</head>\n<body>\n' + body.strip() + '\n\n<script>\n' + js.strip() + '\n</script>\n</body>\n</html>\n'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w').write(doc)
print(OUT, len(doc.encode()), 'bytes')
