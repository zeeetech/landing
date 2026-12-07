# /zeetech

Landing page da Zeetech, em [zeetech.io](https://zeetech.io).

Uma página só, escura, sem build e sem dependência: HTML, CSS e JavaScript no osso.

## Estrutura

| Arquivo      | Papel                                              |
| ------------ | -------------------------------------------------- |
| `index.html` | estrutura, SEO e conteúdo (blocos comentados)             |
| `styles.css` | visual, tokens da marca (`DESIGN_DIRECTIVE.md`) e motion  |
| `main.js`    | scroll-spy, animações de scroll, formulário e menu `/`    |
| `og.png`     | imagem de preview pra redes sociais                       |

## Como atualizar conteúdo

Todo o conteúdo fica direto em `index.html` (100% HTML estático para SEO nativo), com comentários marcando cada seção e bloco repetível:

- **Trabalhos / clientes**: procure por `TRABALHOS` e duplique um `<article class="work-card">`.
- **Open source**: na mesma seção, duplique um `<a class="repo-card">`.
- **zee.tech**: procure por `ZEE.TECH`.
- **Palestras**: procure por `PALESTRAS` e duplique um `<article class="talk-row">`.

## Rodar localmente

É estático, então qualquer servidor serve:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

Ou abra o `index.html` direto no navegador. Não tem passo de build.

## Detalhes

- O **formulário de briefing** monta um `mailto:` no cliente. Nada vai pra servidor
  nenhum, o e-mail abre já preenchido no app da pessoa.
- Aperte a tecla `/` em qualquer lugar da página pra abrir o menu de comandos.
- Acessibilidade: foco de teclado visível, `prefers-reduced-motion` respeitado, e o
  conteúdo continua visível mesmo com o JavaScript desligado.
