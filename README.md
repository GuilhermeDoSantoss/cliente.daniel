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
```

### Adicionar um novo atleta

1. Coloque a foto em `img/` e gere as versões WebP de 400 px e 800 px em `img/opt/` (`nome-400.webp`, `nome-800.webp`).
2. Copie um bloco `<article class="athlete-card" ...>` em `index.html` e altere nome, posição, idade, clube e `data-category` (`senior` ou `youth`).
3. Os contadores do filtro são calculados automaticamente.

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
