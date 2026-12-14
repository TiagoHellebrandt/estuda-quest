#!/usr/bin/env python3
"""Gera preview.html a partir de tokens.json e confere os contrastes.

Uso: python3 design-system/generate_preview.py
Sai com erro se um par de texto ficar abaixo de 4,5 (WCAG 1.4.3), se um contorno ou ícone de interface ficar abaixo
de 3 (WCAG 1.4.11) ou se uma referência não existir. Cores, raios, bordas, fontes e sombras da folha vêm só dos tokens;
no script ficam apenas as medidas de layout da própria página.
"""
import json
import pathlib
import re
import sys

PASTA = pathlib.Path(__file__).parent
T = json.loads((PASTA / "tokens.json").read_text())
ORIGEM = "br.estudaquest.origem"


def no(caminho):
    n = T
    for parte in caminho.split("."):
        n = n[parte]
    return n


def v(caminho):
    """Valor do token já pronto para CSS."""
    x = no(caminho)["$value"]
    while isinstance(x, str) and x.startswith("{"):
        x = no(x[1:-1])["$value"]
    if isinstance(x, dict):
        if "hex" in x:
            return x["hex"]
        if "unit" in x:
            return f"{x['value']}{x['unit']}"
        if "blur" in x:
            a = x["color"].get("alpha", 1)
            px = " ".join(f"{x[k]['value']}px" for k in ("offsetX", "offsetY", "blur", "spread"))
            return f"{px} rgb(0 0 0 / {a})"
    return x


def sombra_texto(caminho):
    """Sombra de texto: uma só, sem espalhamento, como o textShadow do React Native."""
    x = no(caminho)["$value"]
    px = " ".join(f"{x[k]['value']}px" for k in ("offsetX", "offsetY", "blur"))
    return f"{px} {x['color']['hex']}"


def fonte(nome):
    e = no(f"fonte.estilo.{nome}")
    x = e["$value"]
    it = "italic " if e["$extensions"].get("br.estudaquest.italico") else ""
    return f"font:{it}{x['fontWeight']} {x['fontSize']['value']}px/{x['lineHeight']} Inter,sans-serif"


def luz(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contraste(a, b):
    a, b = sorted((luz(a), luz(b)), reverse=True)
    return (a + 0.05) / (b + 0.05)


PARES = [
    ("Texto na tela", "semantico.texto.principal", "semantico.fundo.tela"),
    ("Aviso lido", "semantico.texto.principal", "semantico.fundo.avisoLido"),
    ("Aviso de seguidor (ícone)", "semantico.texto.principal", "semantico.quest.seguidor"),
    ("Apoio na tela", "semantico.texto.secundario", "semantico.fundo.tela"),
    ("Link no cartão", "semantico.texto.link", "semantico.fundo.cartao"),
    ("Texto no azul", "semantico.texto.sobreAzul", "semantico.acao.primaria"),
    ("Texto no roxo", "semantico.texto.sobreRoxo", "semantico.fundo.festa"),
    ("Certa", "semantico.resposta.certaTexto", "semantico.resposta.certaFundo"),
    ("Errada", "semantico.resposta.erradaTexto", "semantico.resposta.erradaFundo"),
    ("Pontos", "semantico.texto.principal", "semantico.quest.pontos"),
    ("Streak", "semantico.texto.principal", "semantico.quest.streak"),
    ("Ranking", "semantico.texto.principal", "semantico.quest.ranking"),
    ("Dica de IA", "semantico.texto.principal", "semantico.quest.dicaIa"),
    ("Texto no marinho (Plano, Sem internet)", "semantico.texto.sobreEscuro", "semantico.fundo.escuro"),
    ("Apoio no marinho (Plano)", "semantico.texto.sobreEscuroApoio", "semantico.fundo.escuro"),
    ("Subiu de nível no marinho", "semantico.texto.sobreEscuroDestaque", "semantico.fundo.escuro"),
    ("Texto no marinho (Subiu de nível)", "semantico.texto.sobreEscuro", "semantico.fundo.escuro"),
    ("Aba inativa (texto)", "semantico.texto.secundario", "semantico.fundo.cartao"),
    ("Aba ativa (texto)", "semantico.texto.link", "semantico.fundo.cartao"),
    ("Missões da IA na tela", "semantico.texto.destaqueRoxo", "semantico.fundo.tela"),
    ("Número do passo", "semantico.texto.destaqueRoxo", "semantico.fundo.passo"),
    ("Ícone da missão", "semantico.texto.principal", "semantico.quest.missaoLeitura"),
    ("Texto no cabeçalho azul do perfil", "semantico.texto.principal", "semantico.fundo.cabecalho"),
    ("Etiqueta da roupa escondida", "semantico.texto.etiquetaBloqueada", "semantico.fundo.etiquetaBloqueada"),
    ("Etiqueta da roupa liberada", "semantico.texto.principal", "semantico.quest.xp"),
    ("Texto no pergaminho", "semantico.texto.principal", "semantico.fundo.pergaminho"),
    ("Apoio no pergaminho", "semantico.texto.secundario", "semantico.fundo.pergaminho"),
    ("PERGAMINHO N DE 5", "semantico.quest.conquista", "semantico.fundo.pergaminho"),
    ("Bônus rápido ativo", "semantico.texto.destaqueRoxo", "semantico.fundo.pergaminho"),
    ("Chip da disciplina", "semantico.texto.principal", "semantico.fundo.tela"),
    ("SUA ESCOLHA", "semantico.texto.link", "semantico.resposta.selecionada"),
    ("Letra da certa", "semantico.texto.sobreResposta", "semantico.resposta.certaTexto"),
    ("Letra da errada", "semantico.texto.sobreResposta", "semantico.resposta.erradaTexto"),
    ("Confirmar resposta", "semantico.texto.principal", "semantico.quest.ranking"),
    ("DICA DA IA", "semantico.texto.destaqueRoxo", "semantico.fundo.cartao"),
    ("Texto da dica", "semantico.texto.principal", "semantico.fundo.cartao"),
    ("Escrevendo… e Restam N de 3", "semantico.texto.secundario", "semantico.fundo.cartao"),
    ("Entender o erro com a IA", "semantico.texto.principal", "semantico.quest.dicaIa"),
    ("Aviso de saída do app", "semantico.texto.principal", "semantico.fundo.aviso"),
    ("Texto no lima do resultado", "semantico.texto.principal", "semantico.quest.resultado"),
    ("Selo do nível no resultado", "semantico.texto.principal", "semantico.quest.seloNivel"),
    ("Confirmado pelo servidor no cartão", "semantico.resposta.certaTexto", "semantico.fundo.cartao"),
    ("Resposta recusada no cartão", "semantico.resposta.erradaTexto", "semantico.fundo.cartao"),
    ("Linha do cartão Seus pontos", "semantico.texto.secundario", "semantico.fundo.cartao"),
    # Texto grande (28/900): mínimo 3, também pelo WCAG 1.4.3.
    ("Pontos do bloco no cartão (grande)", "cor.jogo.roxo", "semantico.fundo.cartao", 3.0),
    ("Destaque no roxo (grande)", "cor.jogo.amarelo", "semantico.fundo.festa", 3.0),
    ("Streak no perfil de outro aluno (grande)", "semantico.texto.streak", "semantico.fundo.cartao", 3.0),
    ("Pontos no perfil de outro aluno (grande)", "semantico.quest.conquista", "semantico.fundo.cartao", 3.0),
]

# Elementos de interface: mínimo 3 (WCAG 1.4.11).
PARES_UI = [
    ("Contorno do Voltar às missões", "semantico.borda.sobreEscuro", "semantico.fundo.escuro"),
    ("Contorno da alternativa", "semantico.borda.controle", "semantico.fundo.questao"),
    ("Contorno da selecionada", "semantico.texto.link", "semantico.resposta.selecionada"),
    ("Contorno da certa", "semantico.resposta.certaTexto", "semantico.resposta.certaFundo"),
    ("Contorno da errada", "semantico.resposta.erradaTexto", "semantico.resposta.erradaFundo"),
    ("Aba inativa na barra", "semantico.icone.inativo", "semantico.fundo.cartao"),
    ("Contorno de jogo na tela", "semantico.borda.jogo", "semantico.fundo.tela"),
    ("Trilha do mapa sobre a grama", "cor.mapa.trilha", "cor.mapa.grama"),
    ("Trilha do mapa sobre o xadrez da grama", "cor.mapa.trilha", "cor.mapa.gramaXadrez"),
    ("Lâmpada de dica gasta", "semantico.quest.dicaGastaTraco", "semantico.quest.dicaGasta"),
    ("Lâmpada de dica que sobra", "semantico.texto.principal", "semantico.quest.pontos"),
    ("Contorno da barra de XP no azul do perfil", "semantico.texto.principal", "semantico.fundo.cabecalho"),
    ("Contorno da roupa escondida", "semantico.borda.controle", "cor.neutro.cinza50"),
    ("Ícone no selo de 100 questões", "semantico.texto.principal", "semantico.quest.seloQuestoes"),
    ("Cadeado da conquista", "semantico.texto.secundario", "semantico.fundo.tela"),
    ("Contorno da alternativa no pergaminho", "semantico.borda.controle", "semantico.fundo.pergaminho"),
    ("Contorno do pergaminho sobre o chão", "semantico.borda.jogo", "semantico.fundo.campo"),
    ("Cronômetro com bônus", "semantico.quest.conquista", "semantico.fundo.pergaminho"),
    ("Cronômetro sem bônus", "semantico.texto.secundario", "semantico.fundo.pergaminho"),
    ("Cursor da dica da IA", "semantico.quest.cursorDica", "semantico.fundo.cartao"),
    ("Contorno do Parar", "semantico.texto.secundario", "semantico.fundo.cartao"),
    ("Ícone do aviso de saída", "semantico.texto.principal", "semantico.fundo.aviso"),
    ("Contorno branco dos botões no roxo", "semantico.texto.sobreRoxo", "semantico.fundo.festa"),
]


def br(n):
    return f"{n:.2f}".replace(".", ",")


def origem(caminho):
    return no(caminho)["$extensions"][ORIGEM]["tipo"]


def amostra(caminho):
    t = origem(caminho)
    nome = caminho.split(".", 1)[1]
    return (f'<div class=sw><i style="background:{v(caminho)}"></i><b>{nome}</b>'
            f'<span>{v(caminho).upper()}</span><span class="o {t}">{t}</span></div>')


def grupo(titulo, g):
    itens = "".join(amostra(f"cor.{g}.{k}") for k in T["cor"][g] if not k.startswith("$"))
    return f"<h3>{titulo}</h3><div class=sws>{itens}</div>"


NOMES = {"portugues": "Português", "matematica": "Matemática", "fisica": "Física", "quimica": "Química",
         "historia": "História", "ingles": "Inglês"}


def disciplinas():
    out = ""
    for k in T["cor"]["disciplina"]:
        if not k.startswith("$"):
            a, b = v(f"cor.disciplina.{k}.cor"), v(f"cor.disciplina.{k}.fundo")
            out += f'<div class=disc style="background:{b};border-left-color:{a}"><b>{NOMES.get(k, k.capitalize())}</b><span>{a.upper()}</span></div>'
    return out


def tabela(linhas):
    return "<table>" + "".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in linhas) + "</table>"


def pagina(contrastes, contrastes_ui):
    m, r = (lambda k: v(f"medida.{k}")), (lambda k: v(f"raio.{k}"))
    s = lambda k: v(f"semantico.{k}")
    css = f"""*{{box-sizing:border-box;margin:0}}body{{{fonte('corpo')};color:{s('texto.principal')};background:{s('fundo.tela')};padding:32px 16px}}
main{{max-width:1120px;margin:auto;display:grid;gap:40px}}h1{{font-size:32px;line-height:1.2}}h2{{font-size:22px;margin-bottom:12px}}h3{{font-size:14px;margin:16px 0 8px}}
p,td{{font-size:14px}}.ap{{color:{s('texto.secundario')};font-size:14px}}
.sws{{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:12px}}.sw i{{display:block;height:44px;border-radius:{r('chip')};border:{m('bordaCartao')} solid {v('cor.app.borda')}}}.sw b,.sw span{{display:block;font-size:12px;line-height:1.45}}
.o{{width:max-content;padding:0 6px;border-radius:{r('chip')};background:{v('cor.suave.verde')}}}.o.aproximado{{background:{v('cor.jogo.amarelo')}}}.o.derivado{{background:{v('cor.suave.roxo')}}}
.ds{{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}}.disc{{border-left:8px solid;border-radius:{r('cartaoApp')};padding:10px 12px;font-size:14px}}.disc span{{display:block;font-size:12px}}
.cols{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:32px;align-items:start}}.col{{display:grid;gap:16px;align-content:start}}
.card{{background:{s('fundo.cartao')};border-radius:{r('cartaoApp')};padding:16px;box-shadow:{v('sombra.cartao')}}}
.q{{background:{s('fundo.questao')};padding:0 0 20px;border-radius:{r('alternativa')};overflow:hidden;box-shadow:{v('sombra.cartao')}}}.q>div{{margin:16px {m('margemTela')} 0}}
.q>.hd{{margin:0;background:{s('fundo.cabecalho')};color:{s('texto.sobreAzul')};padding:16px {m('margemTela')};border-radius:0 0 {r('alternativa')} {r('alternativa')};font-size:14px}}.hd b{{{fonte('subtitulo')};display:block}}
.op{{display:flex;align-items:center;gap:20px;min-height:{m('alternativaAltura')};padding:12px 20px;background:{s('fundo.questao')};border:{m('bordaCartao')} solid {s('borda.controle')};border-radius:{r('alternativa')}}}
.op u{{width:{m('letra')};height:{m('letra')};border-radius:{r('botao')};background:{v('cor.app.letra')};display:grid;place-items:center;font-weight:700;text-decoration:none;flex:none}}.op em{{margin-left:auto;{fonte('corpoForte')}}}
.sel{{background:{s('resposta.selecionada')};border-color:{s('texto.link')}}}.ok{{background:{s('resposta.certaFundo')};border-color:{s('resposta.certaTexto')}}}.ok em{{color:{s('resposta.certaTexto')}}}.no{{background:{s('resposta.erradaFundo')};border-color:{s('resposta.erradaTexto')}}}.no em{{color:{s('resposta.erradaTexto')}}}
.bt{{display:grid;place-items:center;min-height:{m('botaoAltura')};border-radius:{r('botao')};background:{s('acao.primaria')};color:{s('texto.sobreAzul')};{fonte('corpoForte')}}}
.g{{border:{m('bordaJogo')} solid {s('borda.jogo')};box-shadow:{v('sombra.jogo')}}}.gg{{border-radius:{r('cartaoJogo')};box-shadow:{v('sombra.jogoForte')};padding:16px}}.pill{{border-radius:{r('pilula')};background:{s('acao.destaque')}}}
.chs{{display:flex;flex-wrap:wrap;gap:6px}}.ch{{display:grid;place-items:center;height:{m('chipAltura')};padding:0 12px;border-radius:{r('chip')};background:{v('cor.app.fundo')};{fonte('corpoForte')}}}.ch.a{{background:{s('acao.primaria')}}}
.tags{{display:flex;flex-wrap:wrap;gap:16px;padding-bottom:6px}}.tag{{border:{m('bordaJogo')} solid {s('borda.jogo')};border-radius:{r('botao')};box-shadow:{v('sombra.jogoForte')};padding:8px 12px;{fonte('selo')}}}
.num{{{fonte('placar')}}}.dq{{{fonte('destaque')};text-transform:uppercase;text-shadow:{sombra_texto('sombra.textoDestaque')}}}
.bar{{height:16px;background:{s('acao.primaria')}}}.rr{{display:flex;flex-wrap:wrap;gap:12px}}.rr div{{width:92px;height:64px;background:{s('fundo.cartao')};border:{m('bordaCartao')} solid {s('texto.principal')};display:grid;place-items:center;font-size:12px;text-align:center;line-height:1.2}}
table{{border-collapse:collapse;width:100%;background:{s('fundo.cartao')};border-radius:{r('cartaoApp')};overflow:hidden}}td{{padding:8px 12px;border-bottom:{m('bordaCartao')} solid {v('cor.app.borda')};vertical-align:top}}td:last-child{{font-weight:700;text-align:right}}
.ab{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}"""
    esp = "".join(f'<div style="display:flex;gap:12px;align-items:center;font-size:14px"><span style="width:24px">{k}</span><div class=bar style="width:{v("espaco." + k)}"></div></div>' for k in T["espaco"] if k[0] != "$")
    raios = "".join(f'<div style="border-radius:{v("raio." + k)}">{k}<br>{no("raio." + k)["$value"]["value"]}</div>' for k in T["raio"] if k[0] != "$")
    return f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Estuda Quest: design system</title>
<!-- Gerado por generate_preview.py a partir de tokens.json. Não editar à mão. -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,700;0,900;1,900&display=swap"><style>{css}</style><main>
<header><h1>Estuda Quest: design system</h1><p class=ap>Revisado em 11/12/2026. <span style="display:inline-block" class="o observado">observado</span> lido na fonte · <span style="display:inline-block" class="o aproximado">aproximado</span> medido em print · <span style="display:inline-block" class="o derivado">derivado</span> decisão nossa</p></header>
<section class=cols><div class=col><h2>Base: segue o app atual</h2>
<div class=q><div class=hd><b>Questão 2 de 5</b>Matemática · Porcentagem · Fácil</div><div>Quanto é 15% de 500?</div>
<div class=op><u>A</u>25</div><div class="op sel"><u>B</u>50<em>Selecionada</em></div><div class="op ok"><u>C</u>75<em>✓ Certa</em></div><div class="op no"><u>D</u>150<em>✕ Errada</em></div><div class=bt>Próxima questão</div></div>
<div class="card chs"><span class="ch a">Matemática</span><span class=ch>Física</span><span class=ch>Química</span></div>
<div class=card><b>Simulados TRI</b><br><span class=ap>Cartão de lista, raio 10</span></div></div>
<div class=col><h2>Jogo: segue o banco de questões</h2>
<div class=tags><span class=tag style="background:{s('quest.conquista')};color:{s('texto.sobreRoxo')}">Conquista</span><span class=tag style="background:{s('quest.pontos')}">+18 pontos</span><span class=tag style="background:{s('quest.streak')}">7 dias</span></div>
<div class="g gg" style="background:{s('fundo.festa')};color:{s('texto.sobreRoxo')}"><div class=dq style="color:{v('cor.jogo.amarelo')}">Bloco perfeito</div><p style="margin-top:8px">Cinco de cinco na primeira tentativa.</p></div>
<div class="g gg" style="background:{s('quest.pontos')}"><div class=num>1.240</div>pontos na semana</div>
<div class="g gg" style="background:{s('quest.ranking')};box-shadow:{v('sombra.jogo')}"><b>12º · Você</b><br>Sua linha no ranking</div>
<div class=card style="background:{s('quest.dicaIa')}"><b>Dica da IA, depois de errar</b><br>Comece achando 10% do valor.</div>
<div class="bt pill g">Resgatar missão</div></div>
<div class=col><h2>Tipografia: Inter</h2><div class=num>Placar 40/900</div><div style="{fonte('destaque')};text-transform:uppercase">Destaque 28/900</div><div style="{fonte('titulo')}">Título 24/700</div><div style="{fonte('subtitulo')}">Subtítulo 18/700</div><div>Corpo 16/400: enunciado e alternativas</div><div style="{fonte('apoio')}">Apoio 14/400</div><div style="{fonte('selo')}">Selo 12/900</div>
<h2>Espaços</h2><div>{esp}</div><h2>Raios</h2><div class=rr>{raios}</div></div></section>
<section><h2>Disciplinas</h2><p class=ap>Cores dos cartões de disciplina do site. Cor na faixa, texto em marinho, e nunca nas alternativas: o vermelho de Português e o verde de Biologia parecem errado e certo.</p><div class=ds style="margin-top:12px">{disciplinas()}</div></section>
<section><h2>Cores</h2>{grupo('Marca', 'marca')}{grupo('App atual', 'app')}{grupo('Jogo', 'jogo')}{grupo('Fundos suaves', 'suave')}{grupo('Neutros', 'neutro')}{grupo('Para texto', 'acessivel')}{grupo('Personagem', 'avatar')}{grupo('Mapa', 'mapa')}</section>
<section class=cols><div class=col><div><h2>Contraste de texto (mínimo 4,50; texto grande 3,00)</h2>{tabela(contrastes)}</div><div><h2>Contraste de interface (mínimo 3,00)</h2>{tabela(contrastes_ui)}</div></div>
<div class=col><h2>Decisões aprovadas</h2><h3>1. Texto do botão azul: marinho</h3><div class=ab><div class=bt>Marinho · {br(contraste(s('texto.sobreAzul'), s('acao.primaria')))}</div><div class=bt style="color:{v('cor.neutro.branco')}">Branco · {br(contraste(v('cor.neutro.branco'), s('acao.primaria')))}</div></div><p>O branco é o do app atual, mas não passa no mínimo.</p>
<h3>2. Fonte: Inter</h3><p>A do site. O app nos prints usa Roboto.</p><h3>3. Camada de jogo só no jogo</h3><p>Contorno preto e sombra dura só em pontos, streak, missões, conquistas e ranking. A questão fica limpa.</p></div></section></main></html>
"""


def main():
    for caminho in re.findall(r'"\{([\w.]+)\}"', json.dumps(T)):
        no(caminho)
    linhas, linhas_ui, ruins = [], [], []
    for pares, padrao, saida in ((PARES, 4.5, linhas), (PARES_UI, 3.0, linhas_ui)):
        for nome, a, b, *resto in pares:
            minimo = resto[0] if resto else padrao
            c = contraste(v(a), v(b))
            saida.append((nome, br(c)))
            if c < minimo:
                ruins.append(f"{nome} ({br(c)} < {br(minimo)})")
    (PASTA / "preview.html").write_text(pagina(linhas, linhas_ui))
    for nome, c in linhas + linhas_ui:
        print(c, nome)
    if ruins:
        sys.exit(f"Contraste abaixo do mínimo: {', '.join(ruins)}")


if __name__ == "__main__":
    main()
