#!/usr/bin/env python3
"""Monta public/beauty/index.html a partir de beauty.css, body.html y beauty.js (uso: python3 tools/beauty/build.py).
- Solo versión de día (sin modo oscuro ni selector).
- Las dudas (FAQ) viven en el chat de Silence.
- La ceja pelo a pelo (Hairstroke) sale de brow(): la del H1, que se dibuja tras «micropigmentación» (HBROW), y la del progreso
  del formulario de la valoración, que se completa al contestar (BROW).
- Cormorant Garamond y Hanken Grotesk solo las usan las demos del chat de Bela (sus tipografías reales)."""
import json, re, html, os
B = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(B))
OUT = os.path.join(ROOT, 'public/beauty/index.html')
HOME = os.path.join(ROOT, 'public/index.html')

# El logo (letras vectorizadas) sale de la home: así no hay dos copias que mantener
home = [l.strip() for l in open(HOME).read().split('\n')]
scdefs = next(l for l in home if l.startswith('<svg class="sc-defs"'))

TITLE = 'Negocio digital para estudios de micropigmentación · Silence Club'
DESC = ('Marketing digital para estudios de cejas y micropigmentación: web, marca, clientas desde Google e IA, '
        'chat de dudas y tu propio sistema de reservas. Caso real: Bela.')
URL = 'https://silenceclub.es/beauty/'
OG = 'https://silenceclub.es/img/og-beauty-negocio.jpg'
OG_ALT = 'Silence Club Beauty. Construimos tu negocio digital de micropigmentación.'

# Dudas: viven en el chat de Silence (con la voz de Jorge)
FAQ = [
 ('¿Necesito saber de marketing?',
  ['No. Te lo explico sin tecnicismos y lo construyo yo.', 'Tú decides con datos claros y sigues a lo tuyo: micropigmentar.']),
 ('Ya tengo Instagram, ¿no basta?',
  ['Instagram está bien para enseñar tu trabajo, pero es un solo canal y el más saturado: si dejas de publicar, desapareces.',
   'Una web, Google y las IA te traen clientas que ya buscan reservar, aunque ese día no publiques.']),
 ('Uso Booksy, Treatwell o Fresha, ¿tengo que dejarlo?',
  ['No. Si te funciona, lo meto dentro de tu web para que reserven sin salir de ella, como en Bela.',
   'Si prefieres dejar de pagarlo, te monto tu propio sistema de reservas: sin comisiones, todo en un sitio y con tus clientas a tu nombre.']),
 ('¿El chat es un robot con IA?',
  ['No, como este: responde lo que le he enseñado, con tus palabras, sin inventarse nada.',
   'Vemos qué preguntan tus clientas y lo vamos ampliando. Cuando hace falta una persona, abre tu WhatsApp con el mensaje ya escrito.']),
 ('¿Trabajas fuera de Valencia?',
  ['Sí. Trabajo en remoto con estudios de toda España. Tengo proyectos en Valencia, Mallorca y Huesca.']),
 ('¿Cuánto cuesta?',
  ['Depende de lo que ya tengas y de por dónde empecemos.',
   'Por eso lo primero es la valoración inicial, que es gratis: te digo qué tienes, qué te falta, por dónde empezar y cuánto cuesta, antes de que decidas nada.']),
]

I = {
 'HD': '<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5 .6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor"/></svg>',
 'DOT': '<svg class="dot" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4" fill="none" stroke="currentColor" stroke-width="1"/><path d="M5 .6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor"/></svg>',
 'SP': '<path d="M0-10C.9-2.6 2.6-.9 10 0 2.6.9.9 2.6 0 10-.9 2.6-2.6.9-10 0-2.6-.9-.9-2.6 0-10Z"/>',
 'STAR': '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.2 3.9L11.2 6 7.2 7.3 6 11.2 4.8 7.3.8 6l4-1.3z"/></svg>',
 # Hoy / Con Silence: hoy, una línea con ruido; con Silence, en calma y con el medio punto de la marca (JS la hace sonar y callarse al verla)
 'NZ': '<svg viewBox="0 0 44 20" aria-hidden="true"><path d="M1 10L4 5 7 15 10 3 13 17 16 6 19 14 22 2 25 16 28 5 31 15 34 4 37 13 40 7 43 10"/></svg>',
 'CI': '<svg viewBox="0 0 44 20" aria-hidden="true"><path class="w" d="M1 10H31"/><circle cx="37.5" cy="10" r="4.6"/><path class="h" d="M37.5 5.4a4.6 4.6 0 0 1 0 9.2z"/></svg>',
}
# Iconos a línea (24 px), con currentColor
def ico(d, cls='ico'):
    return '<svg class="%s" viewBox="0 0 24 24" aria-hidden="true">%s</svg>' % (cls, d)
I.update({
 'I_IG': ico('<rect x="3.3" y="3.3" width="17.4" height="17.4" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle class="f" cx="17.2" cy="6.8" r="1"/>'),
 'I_G': '<svg class="ico fl" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
 'I_AI': ico('<path d="M10.5 3.5c.6 4.4 2.3 6.1 6.7 6.7-4.4.6-6.1 2.3-6.7 6.7-.6-4.4-2.3-6.1-6.7-6.7 4.4-.6 6.1-2.3 6.7-6.7z"/><path d="M18 14.6c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>'),
 'I_FIND': ico('<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.1 15.1l5.2 5.2"/>'),
 'I_HEART': ico('<path d="M12 19.6s-7.6-4.5-7.6-10.1A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.6 2.5c0 5.6-7.6 10.1-7.6 10.1z"/>'),
 'I_CHAT': ico('<path d="M20 11.6c0 3.9-3.6 7-8 7-1.2 0-2.4-.2-3.4-.7L4.2 19.1l1.3-3.5c-.9-1.1-1.5-2.5-1.5-4 0-3.9 3.6-7 8-7s8 3.1 8 7z"/>'),
 'I_CAL': ico('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9.2 14.9l2 2 3.8-3.9"/>'),
 'I_BACK': ico('<path d="M5.2 11.2a6.9 6.9 0 0 1 12.2-3.9l1.4 1.6"/><path d="M18.8 4.6v4.3h-4.3"/><path d="M18.8 12.8a6.9 6.9 0 0 1-12.2 3.9l-1.4-1.6"/><path d="M5.2 19.4v-4.3h4.3"/>'),
 'I_DATA': ico('<path d="M4 19.5h16"/><path d="M5.5 15.5l4-4.6 3.4 2.8 5.2-6"/><circle cx="18.1" cy="7.7" r="1.3"/>'),
 'I_PIN': ico('<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
 'I_LINK': ico('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>'),
 'I_LOCK': ico('<rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
})

# La ceja pelo a pelo: dos bordes (Bézier) y los trazos entre ellos, como en el Hairstroke.
# Cabeza: trazos casi verticales; cuerpo: en espiga (los de abajo suben, los de arriba bajan); cola: siguen la curva.
# Es la del progreso del formulario. n = trazos de cabeza, pares del cuerpo y trazos de cola; pathLength=1 para dibujarlos con stroke-dashoffset
def brow(n=(11, 30, 7), seed=7):
    import math, random
    def bz(p, t):
        a, b, c, d = p; u = 1 - t
        return tuple(u**3*a[k] + 3*u*u*t*b[k] + 3*u*t*t*c[k] + t**3*d[k] for k in (0, 1))
    U = [(20, 27), (66, 5), (140, -1), (214, 31)]
    L = [(13, 56), (78, 41), (152, 25), (214, 31)]
    def pt(t, f):
        u = bz(U, t); l = bz(L, t); return (l[0] + (u[0]-l[0])*f, l[1] + (u[1]-l[1])*f)
    rnd = random.Random(seed); S = []; nh, nb, nt = n
    def add(t, a, b, bend):
        dx, dy = b[0]-a[0], b[1]-a[1]; m = math.hypot(dx, dy) or 1
        c = ((a[0]+b[0])/2 - dy/m*bend, (a[1]+b[1])/2 + dx/m*bend)
        S.append((t, 'M%.1f %.1fQ%.1f %.1f %.1f %.1f' % (a + c + b)))
    for i in range(nh):
        t = .008 + i*(.16/nh); f0 = .03 + rnd.random()*.1; f1 = .7 + rnd.random()*.25
        add(t, pt(t, f0), pt(t + .022 + rnd.random()*.015, f1), 1.6 + rnd.random())
    for i in range(nb):
        t = .165 + i*(.69/nb) + rnd.random()*.006
        add(t, pt(t, .03 + rnd.random()*.08), pt(t + .05 + rnd.random()*.02, .5 + rnd.random()*.2), 1.6 + rnd.random()*.8)
        add(t + .005, pt(t + .01, .97 - rnd.random()*.06), pt(t + .06 + rnd.random()*.02, .4 + rnd.random()*.16), -1.3 - rnd.random()*.6)
    for i in range(nt):
        t = .85 + i*(.126/nt); add(t, pt(t, .25 + rnd.random()*.5), pt(t + .06, .5), .8)
    S.sort()
    # El contorno (el diseño que se marca antes de pigmentar)
    def seg(p): return 'C%.1f %.1f %.1f %.1f %.1f %.1f' % (p[1] + p[2] + p[3])
    rl = L[::-1]
    shape = 'M%.1f %.1f' % U[0] + seg(U) + seg(rl) + 'Z'
    return S, shape

# La del progreso del formulario: tres grupos (g1-g3), uno por pregunta contestada, con guías y su sombra
def brow_form():
    S, _ = brow()
    g = [[], [], []]
    for t, d in S: g[min(2, int(t*3))].append(d)
    hs = ''.join('<path class="g%d" pathLength="1" style="--d:%d" d="%s"/>' % (k + 1, j, d) for k, grp in enumerate(g) for j, d in enumerate(grp))
    gh = ''.join('<path d="%s"/>' % d for t, d in S)
    return ('<svg class="brow" viewBox="0 0 226 66" aria-hidden="true"><path class="gd" d="M15 0V66M132 -6V66M213 14V48M2 62L224 -2"/>'
            '<g class="gh">' + gh + '</g><g class="hs">' + hs + '</g></svg>')

# La del H1: una ceja de microblading con su sombreado (degradado de cabeza a cola, como el ombré) y los pelos encima:
# en la cabeza, casi verticales; en el cuerpo, dos filas desfasadas que suben y bajan hacia la cola; en la cola, siguen la punta.
# Se dibuja por orden: primero se marca el contorno (el diseño, como antes de pigmentar), se sombrea y se pigmenta pelo a pelo.
# Un destello en la cola salta con la purpurina de la palabra
def brow_hero():
    import math, random
    def bz(p, t):
        a, b, c, d = p; u = 1 - t
        return tuple(u**3*a[k] + 3*u*u*t*b[k] + 3*u*t*t*c[k] + t**3*d[k] for k in (0, 1))
    U = [(14, 31), (70, -1), (160, -12), (226, 36)]
    L = [(8, 60), (82, 46), (172, 25), (226, 36)]
    def pt(t, f):
        u = bz(U, t); l = bz(L, t); return (l[0] + (u[0]-l[0])*f, l[1] + (u[1]-l[1])*f)
    rnd = random.Random(3); S = []
    def add(t, a, b, bend):
        dx, dy = b[0]-a[0], b[1]-a[1]; m = math.hypot(dx, dy) or 1
        c = ((a[0]+b[0])/2 - dy/m*bend, (a[1]+b[1])/2 + dx/m*bend)
        S.append((t, 'M%.1f %.1fQ%.1f %.1f %.1f %.1f' % (a + c + b)))
    for i in range(10):
        t = .015 + i*.015
        add(t, pt(t, .05 + rnd.random()*.1), pt(t + .025 + rnd.random()*.015, .75 + rnd.random()*.2), 1.6 + rnd.random())
    for i in range(30):
        t = .15 + i*(.7/30) + rnd.random()*.008
        add(t, pt(t, .03 + rnd.random()*.08), pt(t + .1 + rnd.random()*.03, .42 + rnd.random()*.2), 1.2 + rnd.random()*.8)
    for i in range(30):
        t = .17 + (i+.5)*(.68/30) + rnd.random()*.008
        add(t, pt(t, .96 - rnd.random()*.05), pt(t + .1 + rnd.random()*.03, .5 + rnd.random()*.2), -1 - rnd.random()*.8)
    for i in range(7):
        t = .84 + i*(.1/7); add(t, pt(t, .2 + rnd.random()*.6), pt(min(.995, t + .09), .5), .6)
    S.sort()
    def c(p): return 'C%.1f %.1f %.1f %.1f %.1f %.1f' % p
    shape = 'M%.1f %.1f' % U[0] + c(U[1] + U[2] + U[3]) + c(L[2] + L[1] + L[0]) + 'C3 52 4 39 14 31Z'
    hs = ''.join('<path pathLength="1" style="--d:%d" d="%s"/>' % (j, d) for j, (t, d) in enumerate(S))
    return ('<svg class="hb" viewBox="-4 -16 236 80" aria-hidden="true"><defs>'
            '<linearGradient id="hb-f" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="226" y2="0"><stop offset="0" stop-color="#D27D86" stop-opacity=".1"/>'
            '<stop offset=".3" stop-color="#C05C74" stop-opacity=".3"/><stop offset=".7" stop-color="#9B2D4E" stop-opacity=".46"/><stop offset="1" stop-color="#9B2D4E" stop-opacity=".3"/></linearGradient>'
            '<linearGradient id="hb-g" gradientUnits="userSpaceOnUse" x1="8" y1="0" x2="226" y2="0"><stop offset="0" stop-color="#D27D86"/><stop offset=".5" stop-color="#B04A66"/><stop offset="1" stop-color="#8E2546"/></linearGradient></defs>'
            '<path class="hb-o" pathLength="1" d="' + shape + '"/><path class="hb-f" d="' + shape + '"/><g class="hb-s">' + hs + '</g>'
            '<g transform="translate(214 30) scale(.62)"><path class="hb-sp" d="M0-10C.9-2.6 2.6-.9 10 0 2.6.9.9 2.6 0 10-.9 2.6-2.6.9-10 0-2.6-.9-.9-2.6 0-10Z"/></g></svg>')
I['BROW'] = brow_form()
I['HBROW'] = brow_hero()

css = open(os.path.join(B, 'beauty.css')).read()

body = open(os.path.join(B, 'body.html')).read()
body = body.replace('{{SCDEFS}}', scdefs)
for k, v in I.items():
    body = body.replace('{{%s}}' % k, v)
left = re.findall(r'\{\{\w+\}\}', body)
assert not left, left

js = open(os.path.join(B, 'beauty.js')).read()
assert '/*FAQ*/[]' in js
js = js.replace('/*FAQ*/[]', json.dumps([[q, a] for q, a in FAQ], ensure_ascii=False))

ld = {"@context": "https://schema.org", "@graph": [
  {"@type": "ProfessionalService", "@id": "https://silenceclub.es/#silenceclub", "name": "Silence Club", "url": "https://silenceclub.es/",
   "email": "info@silenceclub.es", "telephone": "+34685775581", "logo": "https://silenceclub.es/icon-512.png", "slogan": "Primero, silencio."},
  {"@type": "Service", "@id": URL + "#servicio", "name": "Negocio digital para estudios de micropigmentación",
   "serviceType": "Marketing digital, web, marca, captación, chat de dudas, sistema de reservas propio y medición para estudios de cejas y micropigmentación",
   "description": DESC, "url": URL, "provider": {"@id": "https://silenceclub.es/#silenceclub"},
   "areaServed": {"@type": "Country", "name": "España"},
   "audience": {"@type": "BusinessAudience", "name": "Micropigmentadoras, artistas PMU y estudios de belleza"},
   "offers": {"@type": "Offer", "name": "Valoración inicial de tu estudio", "price": "0", "priceCurrency": "EUR"}},
  {"@type": "BreadcrumbList", "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Silence Club", "item": "https://silenceclub.es/"},
    {"@type": "ListItem", "position": 2, "name": "Beauty", "item": URL}]}
]}

head = '''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#F4F0ED">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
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
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT@0,9..144,300..600,100;1,9..144,300..600,100&family=Figtree:wght@400;500;600&family=Cormorant+Garamond:wght@400;500&family=Hanken+Grotesk:wght@400;500&display=swap" rel="stylesheet">
''' % {'t': html.escape(TITLE), 'd': html.escape(DESC), 'u': URL, 'og': OG, 'oa': html.escape(OG_ALT), 'ld': json.dumps(ld, ensure_ascii=False)}

doc = head + '<style>\n' + css.strip() + '\n</style>\n</head>\n<body>\n' + body.strip() + '\n\n<script>\n' + js.strip() + '\n</script>\n</body>\n</html>\n'
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w').write(doc)
print(OUT, len(doc.encode()), 'bytes')
