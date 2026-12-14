# Site Profissional - Empresário de Futebol

Este projeto é um site institucional desenvolvido para um empresário atuante no mundo do futebol, com o objetivo de apresentar sua trajetória, sua atuação no mercado esportivo e os jogadores representados por ele.

## 💼 Sobre o Cliente

O cliente é um empresário com vasta experiência no gerenciamento de carreira de atletas, oferecendo suporte profissional, jurídico e estratégico para jogadores em diferentes fases da carreira. O site visa fortalecer sua presença digital e facilitar o contato com clubes, agentes e atletas.

## ⚽ Objetivo do Site

- Apresentar o perfil profissional do empresário
- Exibir uma lista de jogadores assessorados com fotos, posição, idade e clube atual
- Facilitar o contato através de botões de redes sociais ou formulário
- Garantir uma navegação simples, elegante e responsiva

## 🛠️ Tecnologias Utilizadas

- **HTML5** – Estrutura semântica, SEO técnico (Open Graph, Twitter Card, JSON-LD, sitemap)
- **CSS3** – Design system "Floodlight" (tokens, tipografia variável, animações, responsivo)
- **JavaScript (vanilla, sem dependências)** – Scroll reveal, parallax, filtros, tilt 3D, formulário → WhatsApp

## 📁 Estrutura

```
index.html            Página única (todo o conteúdo)
style.css             Design system + componentes + responsivo
script.js             Interações e animações
fonts/                Fontes self-hosted (Archivo, Inter, Instrument Serif) em subset
img/                  Fotos originais (mantidas)
img/opt/              Versões WebP otimizadas usadas pelo site + logos de parceiros tratados
img/og-image.jpg      Imagem de compartilhamento (redes sociais)
favicon.*, *-icon*    Favicon e ícones de app
site.webmanifest      Manifesto (Android / instalação)
_headers              Cache e headers de segurança (Netlify)
tests/qa.js           Quality Gate automatizado (Playwright + axe-core)
docs/AUDITORIA-E-QA.md  Auditoria de conteúdo, resultados de testes, pendências e checklist de publicação
```

## 🎬 Animações (JavaScript puro, sem bibliotecas)

| Recurso | Técnica | Proteções |
|---|---|---|
| Intro "saída do túnel" (refletores, linhas douradas formando o símbolo, portas se abrindo) | CSS keyframes (transform/opacity/stroke) | 1× por sessão; pode ser pulada com qualquer clique ou tecla; máx. 2 s; desligada com movimento reduzido |
| Títulos com revelação por máscara, scroll reveal e stagger | IntersectionObserver + CSS | Conteúdo visível sem JS |
| Parallax do hero em camadas (texto, parede de fotos, campo, símbolo) | Uma variável CSS `--hy` atualizada via rAF | Só enquanto o hero está na tela |
| Poeira dourada nos refletores | Canvas 2D com sprite pré-renderizado | Só desktop ≥ 1024 px, 30 fps, pausa fora da tela |
| Quadro tático em Serviços | SVG com stroke-dashoffset | Decorativo (`aria-hidden`), oculto em telas < 1180 px |
| Cards dos atletas: tilt 3D, luz que segue o cursor, moldura dourada | Pointer events + CSS vars | Só com mouse; desligado em touch |
| Filtros dos atletas: saída, novo layout e entrada escalonada | Classes CSS + token anti-clique-rápido | Anúncio para leitor de tela |
| Menu mobile: abertura em íris e saída com links caindo | clip-path + transforms | Trap de foco, ESC, movimento reduzido |

O orçamento de CPU e as medições estão em `docs/AUDITORIA-E-QA.md`.

## ✅ Quality Gate

```bash
# na raiz do site
python3 -m http.server 8765
# em outra pasta: npm i playwright axe-core
NODE_PATH=<pasta>/node_modules node tests/qa.js
```

Verifica 404, console, axe-core (WCAG 2.1 AA), 14 larguras (320–2560 px), funcionamento sem JS, movimento reduzido, links, manifesto, JSON-LD e metadados de SEO.

## 🧩 Manutenção

### Adicionar um novo atleta

1. Coloque a foto em `img/` e gere as versões WebP de 400 px e 800 px em `img/opt/` (`nome-400.webp`, `nome-800.webp`).
2. Copie um bloco `<article class="athlete-card" ...>` em `index.html` dentro do grupo correto (após `roster-group` Senior ou Youth) e altere nome, posição, idade, clube, `data-category` (`senior` ou `youth`) e o selo `ac-cat`.
3. Os contadores do filtro são calculados automaticamente; atualize o número fixo do grupo (`roster-group__count`).

## 🖼️ Estrutura das Páginas

- **Home**: Apresentação institucional do empresário
- **Sobre**: História, missão e valores profissionais
- **Jogadores**: Galeria com os atletas assessorados, com informações detalhadas
- **Contato**: Formulário simples ou botões para WhatsApp, Instagram, e-mail

## 📱 Responsividade

O site foi desenvolvido com design responsivo, garantindo boa experiência em computadores, tablets e celulares.

## 🔗 Deploy

https://insidefootbal.netlify.app/

Desenvolvido por: [**Guilherme dos Santos**]
