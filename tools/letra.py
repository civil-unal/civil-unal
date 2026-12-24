"""Dibuja «Civil Perfil», la letra propia de Civil, y la guarda en src/fonts/.

Idea: cada asta es una viga en I. El alma es el trazo, las alas son los remates y en la unión
va un cartabón a 45 grados; las curvas son placas cortadas en octágono. Todo sale de estas medidas.

Uso:  python -m pip install fonttools brotli skia-pathops
      python tools/letra.py && npm run marca
"""
from pathlib import Path
import unicodedata

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import pathops

H = 700            # alto de las mayúsculas
S, T = 156, 122    # grueso del asta y de los trazos horizontales
F, X, G = 104, 42, 30  # ala: alto, lo que sobresale y cartabón
C, CI = 128, 40    # corte de la esquina por fuera y por dentro
LADO, CURVA = 28, 38   # aire a los lados: remates y curvas


def poli(*puntos):
    p = pathops.Path()
    area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(puntos, puntos[1:] + puntos[:1]))
    puntos = puntos if area < 0 else puntos[::-1]
    p.moveTo(*puntos[0])
    for q in puntos[1:]:
        p.lineTo(*q)
    p.close()
    return p


def caja(x0, y0, x1, y1):
    return poli((x0, y0), (x1, y0), (x1, y1), (x0, y1))


def suma(*formas):
    r = formas[0]
    for f in formas[1:]:
        r = pathops.op(r, f, pathops.PathOp.UNION)
    return r


def resta(base, *huecos):
    for h in huecos:
        base = pathops.op(base, h, pathops.PathOp.DIFFERENCE)
    return base


def octo(x0, y0, x1, y1, c, esquinas="1111"):
    """Rectángulo con esquinas cortadas; orden: abajo-izq, abajo-der, arriba-der, arriba-izq"""
    a, b, d, e = [c if k == "1" else 0 for k in esquinas]
    pts = [(x0 + a, y0), (x1 - b, y0), (x1, y0 + b), (x1, y1 - d), (x1 - d, y1), (x0 + e, y1), (x0, y1 - e), (x0, y0 + a)]
    return poli(*[p for i, p in enumerate(pts) if p != pts[i - 1]])


def aro(x0, y0, x1, y1, esquinas="1111", s=S, t=T, c=C, ci=CI):
    return resta(octo(x0, y0, x1, y1, c, esquinas), octo(x0 + s, y0 + t, x1 - s, y1 - t, ci, esquinas))


def ala(x0, x1, y, arriba, izq=1, der=1):
    """Ala del perfil sobre el asta x0-x1, con sus cartabones"""
    k = -1 if arriba else 1
    piezas = [caja(x0 - X * izq, min(y, y + k * F), x1 + X * der, max(y, y + k * F))]
    if izq:
        piezas.append(poli((x0, y + k * F), (x0 - G, y + k * F), (x0, y + k * (F + G))))
    if der:
        piezas.append(poli((x1, y + k * F), (x1 + G, y + k * F), (x1, y + k * (F + G))))
    return suma(*piezas)


def asta(x, y0=0, y1=H, pie="11", tope="11", s=S):
    piezas = [caja(x, y0, x + s, y1)]
    if pie:
        piezas.append(ala(x, x + s, y0, False, int(pie[0]), int(pie[1])))
    if tope:
        piezas.append(ala(x, x + s, y1, True, int(tope[0]), int(tope[1])))
    return suma(*piezas)


def diag(xa, ya, xb, yb, w):
    return poli((xa, ya), (xa + w, ya), (xb + w, yb), (xb, yb))


def remate(x0, x1, y0, y1):
    return caja(x0, y0, x1, y1)


L = {}  # letra -> (forma, ancho, aire izquierdo, aire derecho)
M0 = (H - T) // 2  # base de la barra del medio


def letra(nombre, forma, ancho, izq=LADO, der=LADO):
    L[nombre] = (forma, ancho, izq, der)


A0 = X  # donde empieza un asta con remate a la izquierda

# --- Astas ---
letra("I", asta(A0), S + 2 * X)
W = 2 * S + 158
letra("H", suma(asta(A0), asta(A0 + S + 158), caja(A0, M0, A0 + W, M0 + T)), W + 2 * X)
letra("L", suma(asta(A0, pie="10"), caja(A0, 0, 500, T), remate(392, 500, 0, 262), poli((392, T), (392 - G, T), (392, T + G))), 500, der=14)
E_ = [asta(A0, pie="10", tope="10"), caja(A0, H - T, 500, H), remate(396, 500, H - 238, H), caja(A0, M0, 372, M0 + T), remate(300, 372, M0 - 48, M0 + T + 48), poli((396, H - T), (396 - G, H - T), (396, H - T - G))]
letra("E", suma(*E_, caja(A0, 0, 516, T), remate(412, 516, 0, 238), poli((412, T), (412 - G, T), (412, T + G))), 516, der=20)
letra("F", suma(asta(A0, tope="10"), *E_[1:]), 500, der=10)
letra("T", suma(asta(212, tope=""), caja(0, H - T, 580, H), remate(0, 104, H - 250, H), remate(476, 580, H - 250, H), poli((104, H - T), (104 + G, H - T), (104, H - T - G)), poli((476, H - T), (476 - G, H - T), (476, H - T - G))), 580, 16, 16)

# --- Placas en octágono ---
OW = 540
letra("O", aro(0, 0, OW, H), OW, CURVA, CURVA)
ABRE = caja(OW - S - CI - 4, 262, OW + 10, H - 262)
letra("C", resta(aro(0, 0, OW, H), ABRE), OW, CURVA, 26)
letra("G", suma(resta(aro(0, 0, OW, H), caja(OW - S - CI - 4, 350, OW + 10, H - 250)), caja(OW - S - 86, 268, OW + 24, 268 + F), caja(OW - S, 100, OW, 300)), OW + 24, CURVA, 18)
letra("Q", suma(aro(0, 0, OW, H), poli((262, 210), (400, 210), (OW + 36, -78), (OW - 118, -78))), OW + 20, CURVA, 20)
letra("U", suma(caja(A0, 200, A0 + S, H), caja(A0 + S + 176, 200, A0 + 2 * S + 176, H), ala(A0, A0 + S, H, True), ala(A0 + S + 176, A0 + 2 * S + 176, H, True), resta(aro(A0, 0, A0 + 2 * S + 176, H + 300, "1100"), caja(0, 400, 900, 1100))), 2 * S + 176 + 2 * X)
letra("J", suma(caja(230, 200, 230 + S, H), ala(230, 230 + S, H, True), resta(aro(0, 0, 230 + S, H + 300, "1100", s=S - 8), caja(-10, 250, 226, 1100), caja(-10, 400, 900, 1100))), 230 + S + X, 24, LADO)
DW = A0 + OW - 18
letra("D", suma(aro(A0, 0, DW, H, "0110"), ala(A0, A0 + S, 0, False, 1, 0), ala(A0, A0 + S, H, True, 1, 0)), DW, der=CURVA)
PY = 268
panza = aro(A0, PY, 540, H, "0110")
letra("P", suma(asta(A0, tope="10"), panza), 540, der=20)
letra("R", suma(asta(A0, tope="10"), panza, poli((248, PY + 40), (420, PY + 40), (556, F), (596, F), (596, 0), (420, 0))), 596, der=12)
BM = 326  # cintura
letra("B", suma(aro(A0, BM - 18, 536, H, "0110", c=112), aro(A0, 0, 562, BM - 18 + T, "0110"), ala(A0, A0 + S, 0, False, 1, 0), ala(A0, A0 + S, H, True, 1, 0)), 562, der=28)


def ese(w, espejo=False, tope_recto=False):
    arriba = resta(aro(0, M0, w, H, "1111" if not tope_recto else "0011", c=112 if not tope_recto else 112), caja(w - S - CI - 2, M0 + T, w + 9, H - T - 86))
    abajo = resta(aro(0, 0, w, M0 + T), caja(-9, T + 86, S + CI + 2, M0))
    f = suma(arriba, abajo)
    if espejo:
        m = pathops.Path()
        for c in f.contours:
            pts = [(w - p[0], p[1]) for _, a in c.segments for p in a]
            m.addPath(poli(*pts))
        f = m
    return f


letra("S", ese(500), 500, 30, 30)

# --- Diagonales ---
AW = 660
letra("A", suma(diag(52, 0, 214, H, 172), diag(AW - 52 - 172, 0, AW - 214 - 172, H, 172), caja(214, H - F, AW - 214, H), caja(170, 158, AW - 170, 158 + 104), caja(0, 0, 268, F), caja(AW - 268, 0, AW, F)), AW, 8, 8)
VW = 650
letra("V", suma(diag(224, 0, 46, H, 176), diag(VW - 224 - 176, 0, VW - 46 - 176, H, 176), caja(0, H - F, 268, H), caja(VW - 268, H - F, VW, H), caja(224, 0, VW - 224, 60)), VW, 8, 8)
WW, WB = 980, 150
letra("W", suma(diag(196, 0, 48, H, WB), diag(300, 0, 416, H - 90, WB), diag(WW - 300 - WB, 0, WW - 416 - WB, H - 90, WB), diag(WW - 196 - WB, 0, WW - 48 - WB, H, WB), caja(0, H - F, 246, H), caja(WW - 246, H - F, WW, H)), WW, 8, 8)
MW = 2 * S + 250
letra("M", suma(asta(A0, tope="10"), asta(A0 + S + 250, tope="01"), poli((A0, H), (A0 + 170, H), (A0 + MW / 2, 400), (A0 + MW - 170, H), (A0 + MW, H), (A0 + MW, 470), (A0 + MW / 2, 178), (A0, 470))), MW + 2 * X)
NW = 2 * S + 186
letra("N", suma(asta(A0, tope="10"), asta(A0 + S + 186, pie=""), poli((A0, H), (A0 + 180, H), (A0 + NW, 170), (A0 + NW, 0), (A0 + NW - 170, 0), (A0, 540))), NW + 2 * X)
KW = 640
letra("K", suma(asta(A0), poli((A0 + S - 10, 250), (A0 + S - 10, 420), (398, H - F + 6), (586, H - F + 6), (356, 372), (586, F - 6), (392, F - 6), (262, 300)), caja(362, H - F, KW - 8, H), caja(362, 0, KW, F)), KW, der=10)
XW = 640
letra("X", suma(diag(42, F - 4, 380, H - F + 4, 190), diag(XW - 42 - 190, F - 4, XW - 380 - 190, H - F + 4, 190), caja(0, 0, 276, F), caja(XW - 276, 0, XW, F), caja(10, H - F, 280, H), caja(XW - 280, H - F, XW - 10, H)), XW, 10, 10)
YW = 640
letra("Y", suma(asta(YW / 2 - S / 2, y1=330, tope=""), diag(YW / 2 - S / 2 - 4, 240, 44, H - 20, 178), diag(YW / 2 + S / 2 + 4 - 178, 240, YW - 44 - 178, H - 20, 178), caja(0, H - F, 262, H), caja(YW - 262, H - F, YW, H)), YW, 6, 6)
ZW = 530
letra("Z", suma(caja(6, H - T, ZW - 6, H), caja(0, 0, ZW, T), remate(6, 110, H - 236, H), remate(ZW - 104, ZW, 0, 236), diag(0, T - 4, ZW - 6 - 212, H - T + 4, 212)), ZW, 24, 24)

# --- Cifras: todas del mismo ancho, para que las columnas cuadren ---
NW_ = 480
letra("zero", aro(0, 0, NW_, H), NW_, 26, 26)
letra("one", suma(asta(168, tope=""), poli((168, H), (54, H - 78), (54, H - 78 - 118), (168, H - 128))), NW_, 26, 26)
letra("two", suma(resta(aro(0, M0 - 20, NW_, H), caja(-9, M0 - 40, S + CI, H - T - 92)), poli((0, 0), (0, 150), (NW_ - S - 60, M0 + 100), (NW_ - 30, M0 + 40), (214, T), (214, 0)), caja(0, 0, NW_, T), remate(NW_ - 100, NW_, 0, 214)), NW_, 26, 26)
tres = suma(resta(aro(0, BM - 18, NW_ - 14, H, c=112), caja(-9, 0, S + CI, H - T - 86)), resta(aro(0, 0, NW_, BM - 18 + T), caja(-9, T + 86, S + CI, 900)), caja(170, BM - 18, 330, BM - 18 + T))
letra("three", tres, NW_, 26, 26)
letra("four", suma(asta(268, tope="", s=148), poli((268 + 148, H), (236, H), (0, 268), (0, 158), (150, 158), (150, 262), (268, 440)), caja(0, 158, NW_, 158 + 108)), NW_, 26, 26)
letra("five", suma(caja(20, M0 - 10, 20 + 148, H), caja(20, H - T, NW_ - 22, H), remate(NW_ - 116, NW_ - 22, H - 196, H), resta(aro(0, 0, NW_, 446), caja(-9, T + 82, S + CI, 446 - T))), NW_, 26, 26)
letra("six", suma(aro(0, 0, NW_, 446), resta(aro(0, 0, NW_, H), caja(S, T, NW_ + 9, H - T - 84), caja(S + 50, -9, NW_ + 9, 440))), NW_, 26, 26)
letra("seven", suma(caja(0, H - T, NW_, H), remate(0, 100, H - 214, H), poli((NW_, H), (NW_, H - 170), (322, 0), (128, 0), (NW_ - 176, H - T))), NW_, 26, 26)
letra("eight", suma(aro(14, BM - 18, NW_ - 14, H, c=112, s=148), aro(0, 0, NW_, BM - 18 + T)), NW_, 26, 26)
letra("nine", suma(aro(0, H - 446, NW_, H), resta(aro(0, 0, NW_, H), caja(-9, T + 84, NW_ - S, H - T), caja(-9, 260, NW_ - S - 50, H + 9))), NW_, 26, 26)

# --- Puntuación ---
P = 150
letra("period", octo(0, 0, P, P, 26), P, 24, 24)
letra("comma", poli((26, P), (P - 26, P), (P, P - 26), (P, 40), (64, -110), (8, -110), (40, 0), (0, 0), (0, P - 26)), P, 24, 24)
letra("colon", suma(octo(0, 0, P, P, 26), octo(0, 330, P, 330 + P, 26)), P, 24, 24)
letra("semicolon", suma(L["comma"][0], octo(0, 330, P, 330 + P, 26)), P, 24, 24)
letra("hyphen", caja(0, 254, 220, 254 + 112), 220, 24, 24)
letra("endash", caja(0, 254, 380, 254 + 112), 380, 24, 24)
letra("emdash", caja(0, 254, 620, 254 + 112), 620, 24, 24)
letra("exclam", suma(octo(0, 0, P, P, 26), poli((0, H), (P, H), (P - 26, 226), (26, 226))), P, 30, 30)
letra("exclamdown", suma(octo(0, H - P, P, H, 26), poli((0, 0), (P, 0), (P - 26, H - 226), (26, H - 226))), P, 30, 30)
QW = 440
letra("question", suma(resta(aro(0, 250, QW, H, s=150), caja(-9, 0, 150 + CI, H - T - 84), caja(-9, 0, 146, 460)), caja(146, 206, 146 + P, 372), octo(146, 0, 146 + P, P, 26)), QW, 26, 26)
q = pathops.Path()
for c in L["question"][0].contours:
    q.addPath(poli(*[(QW - p[0], H - p[1]) for _, a in c.segments for p in a]))
letra("questiondown", q, QW, 26, 26)
letra("slash", diag(0, -60, 226, H + 60, 128), 354, 10, 10)
letra("quotesingle", poli((0, H), (120, H), (98, 430), (22, 430)), 120, 26, 26)
letra("quotedbl", suma(L["quotesingle"][0], poli((170, H), (290, H), (268, 430), (192, 430))), 290, 26, 26)
letra("parenleft", poli((250, H + 40), (120, H + 40), (0, H - 90), (0, 50), (120, -80), (250, -80), (136, 92), (136, H - 132)), 250, 30, 10)
letra("parenright", poli((0, H + 40), (130, H + 40), (250, H - 90), (250, 50), (130, -80), (0, -80), (114, 92), (114, H - 132)), 250, 10, 30)
letra("plus", suma(caja(0, 294, 400, 406), caja(144, 150, 256, 550)), 400, 26, 26)
letra("percent", suma(aro(0, 360, 300, H, s=96, t=90, c=76, ci=22), aro(410, 0, 710, 340, s=96, t=90, c=76, ci=22), diag(170, 0, 410, H, 130)), 710, 26, 26)
letra("periodcentered", octo(0, 270, P, 270 + P, 26), P, 24, 24)
L["space"] = (pathops.Path(), 200, 0, 0)

# --- Tildes: también son piezas de acero, sin curvas ---
def agudo(cx):
    return poli((cx - 70, 752), (cx + 46, 752), (cx + 142, 896), (cx - 14, 896))
def virgulilla(cx):
    return poli((cx - 176, 748), (cx - 84, 748), (cx - 66, 782), (cx - 26, 782), (cx + 44, 748), (cx + 136, 748), (cx + 176, 792), (cx + 176, 880), (cx + 84, 880), (cx + 66, 846), (cx + 26, 846), (cx - 44, 880), (cx - 136, 880), (cx - 176, 836))
def dieresis(cx):
    return suma(octo(cx - 156, 756, cx - 26, 880, 22), octo(cx + 26, 756, cx + 156, 880, 22))


TILDES = {"Á": ("A", agudo), "É": ("E", agudo), "Í": ("I", agudo), "Ó": ("O", agudo), "Ú": ("U", agudo), "Ü": ("U", dieresis), "Ñ": ("N", virgulilla)}
NOMBRE = {"Á": "Aacute", "É": "Eacute", "Í": "Iacute", "Ó": "Oacute", "Ú": "Uacute", "Ü": "Udieresis", "Ñ": "Ntilde"}
for k, (base, marca) in TILDES.items():
    f, w, i, d = L[base]
    letra(NOMBRE[k], suma(f, marca(w / 2 + (14 if base == "E" else 0))), w, i, d)

SIGNOS = {" ": "space", "\u00a0": "space", ".": "period", ",": "comma", ":": "colon", ";": "semicolon", "-": "hyphen", "\u2011": "hyphen", "–": "endash", "—": "emdash", "!": "exclam", "¡": "exclamdown", "?": "question", "¿": "questiondown", "/": "slash", "'": "quotesingle", "’": "quotesingle", '"': "quotedbl", "“": "quotedbl", "”": "quotedbl", "(": "parenleft", ")": "parenright", "+": "plus", "%": "percent", "·": "periodcentered"}
SIGNOS |= dict(zip("0123456789", "zero one two three four five six seven eight nine".split()))


def glifo(forma, dx):
    pen = TTGlyphPen(None)
    for c in forma.contours:
        pts = [p for _, a in c.segments for p in a]
        limpio = [(round(x + dx), round(y)) for x, y in pts]
        limpio = [p for i, p in enumerate(limpio) if p != limpio[i - 1]]
        # Quita los puntos que quedan sobre una misma recta
        fin = [p for i, p in enumerate(limpio) if (p[0] - limpio[i - 1][0]) * (limpio[(i + 1) % len(limpio)][1] - p[1]) != (p[1] - limpio[i - 1][1]) * (limpio[(i + 1) % len(limpio)][0] - p[0])]
        if len(fin) < 3:
            continue
        pen.moveTo(fin[0])
        for p in fin[1:]:
            pen.lineTo(p)
        pen.closePath()
    return pen.glyph()


def construir(carpeta: Path):
    orden = [".notdef", *L]
    glifos = {".notdef": glifo(aro(0, 0, 400, H), 50)} | {n: glifo(f, i) for n, (f, w, i, d) in L.items()}
    medidas = {".notdef": (500, 50)} | {n: (round(w + i + d), 0) for n, (f, w, i, d) in L.items()}
    mapa = {ord(k): v for k, v in SIGNOS.items()}
    for n in L:
        if len(n) == 1:
            mapa[ord(n)] = mapa[ord(n.lower())] = n   # unicase: la minúscula usa la misma forma
    for k, n in NOMBRE.items():
        mapa[ord(k)] = mapa[ord(k.lower())] = n
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(orden)
    fb.setupCharacterMap(mapa)
    fb.setupGlyf(glifos)
    tabla = fb.font["glyf"]
    fb.setupHorizontalMetrics({n: (a, getattr(tabla[n], "xMin", 0) or 0) for n, (a, _) in medidas.items()})
    fb.setupHorizontalHeader(ascent=930, descent=-200)
    fb.setupNameTable({"familyName": "Civil Perfil", "styleName": "Regular", "uniqueFontIdentifier": "CivilPerfil-1", "fullName": "Civil Perfil", "psName": "CivilPerfil-Regular", "version": "Version 1.0", "description": "Letra propia de la web de Ingeniería Civil, UNAL Medellín"})
    fb.setupOS2(sTypoAscender=930, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=930, usWinDescent=200, sCapHeight=H, sxHeight=H, usWeightClass=900, fsType=0)
    fb.setupPost()
    grupo = {"A": "[A Aacute]", "O": "[O Oacute C G Q]", "V": "[V W Y]"}
    addOpenTypeFeaturesFromString(fb.font, f"""feature kern {{
      pos {grupo['A']} {grupo['V']} -118; pos {grupo['V']} {grupo['A']} -118; pos {grupo['A']} T -70; pos T {grupo['A']} -70;
      pos {grupo['A']} {grupo['O']} -26; pos {grupo['O']} {grupo['A']} -26; pos {grupo['V']} {grupo['O']} -30; pos {grupo['O']} {grupo['V']} -30;
      pos L {grupo['V']} -74; pos L T -64; pos [P F] {grupo['A']} -70; pos [P F T V W Y] [period comma] -90; pos R {grupo['V']} -26; pos {grupo['A']} [U Uacute] -10; pos J {grupo['A']} -16;
    }} kern;""")
    carpeta.mkdir(parents=True, exist_ok=True)
    fb.font.save(carpeta / "civil-perfil.ttf")
    fb.font.flavor = "woff2"
    fb.font.save(carpeta / "civil-perfil.woff2")
    print(len(orden), "glifos,", (carpeta / "civil-perfil.woff2").stat().st_size, "bytes")


if __name__ == "__main__":
    construir(Path(__file__).resolve().parent.parent / "src" / "fonts")
