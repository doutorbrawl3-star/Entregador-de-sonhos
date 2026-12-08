#!/usr/bin/env python3
# build-standalone.py — regenera standalone.html e standalone-offline.html
# a partir dos arquivos-fonte (index.html, style.css, js/*.js).
# Uso: python3 build-standalone.py
# A versão offline embute o Three.js r128 local (mesma versão do CDN).
import re
from pathlib import Path

BASE = Path(__file__).resolve().parent
THREE_LOCAL = BASE / "vendor/three-r128.min.js"  # r128 extraído do standalone-offline atual
CDN_THREE = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"

ARQUIVOS_JS = ["sonhos", "save", "desafio", "album", "historias", "titulos", "oficina", "criacao", "loja", "jogo"]


def bloco_js():
    """Concatena os 4 arquivos JS com marcadores, na ordem de carregamento.
    Preserva o conteúdo exato (cada arquivo termina com \\n); uma linha em
    branco separa as seções, como no standalone original."""
    partes = []
    for nome in ARQUIVOS_JS:
        conteudo = (BASE / "js" / f"{nome}.js").read_text(encoding="utf-8")
        partes.append(f"// ===== {nome} =====\n{conteudo}")
    return "\n".join(partes)


def montar(offline):
    html = (BASE / "index.html").read_text(encoding="utf-8")
    css = (BASE / "style.css").read_text(encoding="utf-8")
    # embute o CSS no lugar do <link> (linha em branco antes do </style>)
    html = html.replace(
        '<link rel="stylesheet" href="style.css">',
        f"<style>\n{css}\n</style>",
    )
    # bloco de scripts originais que será substituído (o index.html carrega
    # o Three.js local em vendor/; a versão online do standalone continua
    # com o CDN, para o arquivo único funcionar sozinho quando baixado)
    padrao_scripts = re.compile(
        r'<script src="vendor/three-r128\.min\.js"></script>\n'
        r'<script src="js/sonhos\.js"></script>\n'
        r'<script src="js/save\.js"></script>\n'
        r'<script src="js/desafio\.js"></script>\n'
        r'<script src="js/album\.js"></script>\n'
        r'<script src="js/historias\.js"></script>\n'
        r'<script src="js/titulos\.js"></script>\n'
        r'<script src="js/oficina\.js"></script>\n'
        r'<script src="js/criacao\.js"></script>\n'
        r'<script src="js/loja\.js"></script>\n'
        r'<script src="js/jogo\.js"></script>'
    )
    if offline:
        three = THREE_LOCAL.read_text(encoding="utf-8").rstrip("\n")
        bloco_three = (
            "<script>\n\n\n\n"
            "/* Three.js r128 embutido — jogo funciona offline, sem internet */\n"
            f"{three}\n\n\n\n\n</script>"
        )
    else:
        bloco_three = f'<script src="{CDN_THREE}"></script>'
    substituicao = f"{bloco_three}\n<script>\n\n{bloco_js()}\n</script>"
    # usar função como reposição: o conteúdo do three.min.js tem barras
    # invertidas que o re.sub interpretaria como escapes
    novo, n = padrao_scripts.subn(lambda _m: substituicao, html)
    if n != 1:
        raise SystemExit("ERRO: bloco de <script> do index.html não encontrado (esperava 1 ocorrência)")
    return novo


def main():
    (BASE / "standalone.html").write_text(montar(offline=False), encoding="utf-8")
    (BASE / "standalone-offline.html").write_text(montar(offline=True), encoding="utf-8")
    print("standalone.html e standalone-offline.html regenerados.")


if __name__ == "__main__":
    main()
