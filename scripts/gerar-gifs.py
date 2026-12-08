"""Gera os GIFs de public/gifs/.

1) Fotos: cada exercício do free-exercise-db (domínio público, Unlicense,
   https://github.com/yuhonas/free-exercise-db) tem 2 fotos (início e fim do movimento).
   Aqui elas viram um GIF que alterna entre as duas.
2) Bonequinhos: para os exercícios sem foto adequada no banco, desenha um boneco animado.

Uso: python3 scripts/gerar-gifs.py <pasta com as fotos baixadas>/
     (a pasta tem uma subpasta por id do free-exercise-db, com 0.jpg e 1.jpg)
"""
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SAIDA = Path(__file__).resolve().parent.parent / 'public' / 'gifs'
LARGURA = 420

# slug do site -> id no free-exercise-db
FOTOS = {
    'supino': 'Leverage_Chest_Press',
    'peck-deck': 'Butterfly',
    'desenvolvimento': 'Leverage_Shoulder_Press',
    'puxador-alto': 'Wide-Grip_Lat_Pulldown',
    'pullover': 'Straight-Arm_Pulldown',
    'remada-baixa': 'Seated_Cable_Rows',
    'encolhimento': 'Cable_Shrugs',
    'rosca-direta': 'Standing_Biceps_Cable_Curl',
    'rosca-inversa': 'Reverse_Cable_Curl',
    'triceps-polia': 'Triceps_Pushdown',
    'ponte-gluteo': 'Butt_Lift_Bridge',
    'abdominal-crunch': 'Crunches',
    'flexao-inclinada': 'Incline_Push-Up',
    'elevacao-frontal': 'Front_Cable_Raise',
    'prancha': 'Plank',
    'circulos-braco': 'Arm_Circles',
    'rotacao-ombro': 'Shoulder_Circles',
    'along-peitoral': 'Chest_And_Front_Of_Shoulder_Stretch',
    'along-costas': 'One_Arm_Against_Wall',
    'along-triceps': 'Triceps_Stretch',
    'along-posterior': 'Hamstring_Stretch',
    'along-ombro': 'Shoulder_Stretch',
    'along-biceps': 'Standing_Biceps_Stretch',
    'along-panturrilha': 'Calf_Stretch_Hands_Against_Wall',
    'along-quadriceps': 'On_Your_Side_Quad_Stretch',
    'along-quadril': 'Knee_Across_The_Body',
}


def foto(slug: str, origem: Path):
    quadros = []
    for n in (0, 1):
        im = Image.open(origem / FOTOS[slug] / f'{n}.jpg').convert('RGB')
        alt = round(im.height * LARGURA / im.width)
        quadros.append(im.resize((LARGURA, alt), Image.LANCZOS))
    pal = quadros[0].quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    q = [im.quantize(palette=pal, dither=Image.Dither.NONE) for im in quadros]
    q[0].save(SAIDA / f'{slug}.gif', save_all=True, append_images=q[1:], duration=[900, 900], loop=0, optimize=True)


# ---------------------------------------------------------------- bonequinhos
L, A = 420, 280
FUNDO, CHAO, CORPO, DESTAQUE = (238, 241, 247), (196, 202, 214), (30, 41, 70), (47, 91, 234)
ESP = 11


def linha(d, a, b, cor=CORPO):
    d.line([a, b], fill=cor, width=ESP, joint='curve')
    for p in (a, b):
        d.ellipse([p[0] - ESP / 2, p[1] - ESP / 2, p[0] + ESP / 2, p[1] + ESP / 2], fill=cor)


def cabeca(d, c, r=17):
    d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=CORPO)


def polar(o, ang, comp):
    return (o[0] + comp * math.cos(math.radians(ang)), o[1] - comp * math.sin(math.radians(ang)))


def tela():
    im = Image.new('RGB', (L, A), FUNDO)
    d = ImageDraw.Draw(im)
    return im, d


def suave(t):  # 0..1..0 com aceleração suave
    return (1 - math.cos(2 * math.pi * t)) / 2


def elevacao_perna(t):
    """Deitado de barriga para cima: joelho dobrado apoiado, a outra perna estendida sobe."""
    im, d = tela()
    y = 210
    d.line([(20, y + 14), (400, y + 14)], fill=CHAO, width=4)
    ombro, quadril = (120, y), (230, y)
    cabeca(d, (92, y - 6))
    linha(d, ombro, quadril)
    linha(d, ombro, (170, y + 2))  # braço ao lado do corpo
    joelho = (290, y - 60)
    linha(d, quadril, joelho)
    linha(d, joelho, (330, y + 4))
    ang = 45 * suave(t)  # perna estendida sobe até ~45°
    pe = polar(quadril, ang, 150)
    linha(d, quadril, pe, DESTAQUE)
    return im


def abducao(t):
    """Deitado de lado: a perna de cima sobe reta, sem passar da linha do quadril para trás."""
    im, d = tela()
    y = 200
    d.line([(20, y + 24), (400, y + 24)], fill=CHAO, width=4)
    cabeca(d, (70, y - 30))
    ombro, quadril = (105, y), (225, y)
    linha(d, ombro, (80, y - 15))
    linha(d, ombro, quadril)
    linha(d, ombro, (150, y + 18))  # braço da frente apoiado
    linha(d, quadril, (370, y + 12))  # perna de baixo
    pe = polar(quadril, -3 + 30 * suave(t), 150)
    linha(d, quadril, pe, DESTAQUE)
    return im


def panturrilha(t):
    """De pé, segurando a estação para equilíbrio: sobe na ponta dos pés e desce devagar."""
    im, d = tela()
    chao = 266
    d.line([(20, chao + 6), (400, chao + 6)], fill=CHAO, width=4)
    d.rectangle([300, 40, 312, chao], fill=CHAO)  # apoio
    sobe = 22 * suave(t)
    x = 210
    tornozelo = (x, chao - 8 - sobe)
    joelho = (x, tornozelo[1] - 58)
    quadril = (x, joelho[1] - 58)
    ombro = (x, quadril[1] - 60)
    cabeca(d, (x, ombro[1] - 26))
    linha(d, quadril, ombro)
    linha(d, ombro, (300, ombro[1] + 30))  # mão no apoio
    linha(d, quadril, joelho)
    linha(d, joelho, tornozelo, DESTAQUE)
    linha(d, tornozelo, (x + 30, chao), DESTAQUE)  # pé: só a ponta no chão
    return im


def marcha(t):
    """Marcha no lugar: joelhos sobem alternados, braços balançam."""
    im, d = tela()
    chao = 255
    d.line([(20, chao + 6), (400, chao + 6)], fill=CHAO, width=4)
    x = 210
    quadril, ombro = (x, 140), (x, 60)
    cabeca(d, (x, 32))
    linha(d, quadril, ombro)
    fase = math.sin(2 * math.pi * t)
    for lado, s in ((1, fase), (-1, -fase)):
        lev = max(0.0, s)  # só sobe quando a fase é positiva
        joelho = polar(quadril, -90 + 75 * lev, 68)
        pe = (joelho[0], min(chao, joelho[1] + 62))
        linha(d, quadril, joelho, DESTAQUE if lado == 1 else CORPO)
        linha(d, joelho, pe, DESTAQUE if lado == 1 else CORPO)
        # braço oposto à perna: desce do ombro e balança para frente/trás
        cot = polar(ombro, -90 - 30 * s * lado, 46)
        linha(d, ombro, cot)
        linha(d, cot, polar(cot, -60 if s * lado < 0 else -100, 38))
    return im


def rotacao_tronco(t):
    """Visto de cima de frente: braços cruzados no peito, o tronco gira para um lado e para o outro."""
    im, d = tela()
    chao = 255
    d.line([(20, chao + 6), (400, chao + 6)], fill=CHAO, width=4)
    x = 210
    giro = math.sin(2 * math.pi * t)  # -1..1
    larg = 62 * (0.45 + 0.55 * abs(math.cos(math.asin(giro))))  # ombros "encurtam" quando giram
    quadril = (x, 150)
    ombro_c = (x + 10 * giro, 70)
    cabeca(d, (ombro_c[0] + 6 * giro, 40))
    linha(d, quadril, ombro_c)
    oe, od = (ombro_c[0] - larg, ombro_c[1]), (ombro_c[0] + larg, ombro_c[1])
    linha(d, oe, od, DESTAQUE)
    linha(d, oe, (ombro_c[0] + 10, 100), DESTAQUE)  # braços cruzados
    linha(d, od, (ombro_c[0] - 10, 100), DESTAQUE)
    for dx in (-22, 22):  # pernas paradas, joelhos levemente soltos
        linha(d, (x + dx / 2, 150), (x + dx, 205))
        linha(d, (x + dx, 205), (x + dx, chao))
    return im


BONECOS = {
    'elevacao-perna': elevacao_perna,
    'abducao-quadril': abducao,
    'panturrilha': panturrilha,
    'marcha': marcha,
    'rotacao-tronco': rotacao_tronco,
}


def boneco(slug: str, n=16, ms=90):
    quadros = [BONECOS[slug](i / n).quantize(colors=32, method=Image.Quantize.MEDIANCUT) for i in range(n)]
    quadros[0].save(SAIDA / f'{slug}.gif', save_all=True, append_images=quadros[1:], duration=ms, loop=0, optimize=True)


if __name__ == '__main__':
    SAIDA.mkdir(parents=True, exist_ok=True)
    origem = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if origem:
        for s in FOTOS:
            foto(s, origem)
    for s in BONECOS:
        boneco(s)
    print('ok', len(list(SAIDA.glob('*.gif'))), 'gifs')
