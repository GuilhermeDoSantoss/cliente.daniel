# Inside Football — Auditoria de conteúdo, Quality Gate e publicação

Branch: `claude/gifted-fermat-odxc4g` · Base de comparação: commit `f90580d` (site original)

---

## 1. Auditoria de conteúdo (original × atual)

Comparação automática do HTML original com o atual (extração de textos, links, atributos e dados de cada card).

| Item | Original | Atual | Resultado |
|---|---|---|---|
| Atletas | 19 (8 Senior + 11 Youth) | 19 (8 Senior + 11 Youth) | Idênticos (nome, foto, posição, idade, clube, categoria, destaque) |
| Textos institucionais | — | — | 100% presentes, sem alteração de redação |
| WhatsApp | +55 21 98396-9272, mesma mensagem | idem | Preservado (agora também funciona sem JS) |
| Instagram | insidefootball.service | idem | Preservado |
| E-mail | ver pendência P1 | idem | Preservado como estava |
| Serviços (4) e pilares (3) | — | — | Preservados |
| Parceiros (5) | CBF, Partner, FIFA, Bertolucci, Valadao | idem (alt text) | Preservados; logos tratados para fundo escuro |
| Números do hero | 26 / 7 / 12 | 26 / 7 / 12 | Preservados |
| Fotografias | originais em `img/` | WebP derivados das mesmas fotos em `img/opt/` | Originais mantidos no repositório |

**Divergência 18 × 19 atletas:** o site original e o atual têm **19 cards**. O "18" veio de uma contagem
preliminar feita antes da enumeração completa. Há **dois atletas chamados "Lucas Gabriel"**
(Senior, 24 anos, Al Sharq; Youth, 17 anos, Fujairah FC); contar nomes únicos resulta em 18. Nenhum atleta foi
removido ou adicionado.

---

## 2. Pendências que dependem exclusivamente do cliente

| # | Pendência | Situação no site |
|---|---|---|
| P1 | **E-mail divergente**: o texto exibido é `danielmartinsc.insidefootball@gmail.com`, mas o link abre `insidefootball@gmail.com` | Mantido como no original. Confirmar o endereço correto. |
| P2 | **26 atletas** no hero × 19 atletas exibidos | Mantido. Confirmar o número ou a lista. |
| P3 | Grafia dos parceiros: alt "Valadao" × logo "VALLADAO SPORTS"; alt "Partner" para o logo da Rivorelli Sports | Mantido. Confirmar os nomes. |
| P4 | Copyright "© 2025" | Mantido. Confirmar o ano. |
| P5 | **Mudança funcional:** o formulário original apenas simulava o envio, e a mensagem se perdia. Agora ele valida os campos e abre o WhatsApp com a mensagem preenchida. | Requer aprovação. Alternativas: Netlify Forms ou e-mail. |
| P6 | Fotos de atletas menores de idade (11–17 anos) | Recomenda-se confirmar a autorização dos responsáveis para uso de imagem (ECA/LGPD). Nenhuma alteração foi feita. |

---

## 3. Quality Gate (última execução)

Ambiente: container Linux, Playwright 1.63 com **Chromium apenas**. Servidor local sem compressão
(`python3 -m http.server`) e servidor com gzip que imita o Netlify (para o Lighthouse).

| Teste | Resultado |
|---|---|
| Navegação (âncoras, menu mobile, ESC, trap de foco, foco após navegação) | ✅ Aprovado |
| Filtros (All 19 / Senior 8 / Youth 11, cliques rápidos, anúncio para leitor de tela) | ✅ Aprovado |
| Formulário (4 erros inline, foco no 1º inválido, abertura do WhatsApp com os dados) | ✅ Aprovado (a página do wa.me não carregou porque o host é bloqueado neste ambiente) |
| Links externos (formato, `target=_blank`, `rel=noopener`) | ✅ Aprovado. ⚠️ Disponibilidade real de instagram.com e wa.me **não verificada** (rede bloqueada) |
| Recursos 404 / requisições falhas | ✅ 0 |
| Console (erros e warnings) | ✅ 0 |
| Acessibilidade axe-core (WCAG 2.1 A/AA + best practices), desktop e mobile | ✅ 0 violações |
| Responsividade: 320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1366, 1440, 1680, 1920, 2560 px | ✅ Sem rolagem horizontal, sem sobreposição no nav, sem texto < 10 px, alvos de toque ≥ 40 px |
| Sem JavaScript | ✅ 19/19 atletas visíveis com nome e foto, números finais, parceiros em grade estática, intro desativada |
| `prefers-reduced-motion` | ✅ 0 animações infinitas ativas, sem partículas, sem split de títulos |
| Favicon e manifesto | ✅ Todos os ícones respondem 200; tamanhos reais conferem com o manifesto |
| Dados estruturados (JSON-LD) | ✅ JSON válido, `Organization` com name, url, logo, telephone, address, sameAs, founder. ⚠️ Validado localmente, não no Rich Results Test (rede) |
| SEO técnico | ✅ 1 h1, hierarquia h1→h2→h3→h4, canonical, OG (10 tags), Twitter (4), sitemap, robots, todas as imagens com alt e dimensões |
| Lighthouse mobile (servidor com gzip) | ✅ Performance 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100 |
| Lighthouse desktop (servidor com gzip) | ✅ 100 · 100 · 100 · 100 |
| Core Web Vitals (Lighthouse mobile, simulação 4G lento + CPU 4×) | LCP 0,9 s · CLS 0 · TBT 30 ms |
| Vazamento de memória (21 ciclos de filtros, menu, formulário e rolagem) | ✅ Estável: heap ~1,7 MB, 2569 nós DOM e 62 listeners constantes |
| CPU das animações (CDP, hero parado por 10 s) | Celular com CPU 4× mais lenta: **0,1%**. Desktop: ~8% em headless sem GPU, só com partículas. Fora do hero: 0,3% |

### Não executado (e por quê)

- **Firefox e WebKit (Playwright):** não estão instalados no ambiente e a instalação de outros navegadores não é permitida aqui.
- **Safari real (macOS/iOS):** WebKit automatizado não substitui o Safari, e nenhum dos dois foi executado.
- **Dispositivos físicos:** todos os testes mobile são **emulação** (iPhone 13, Pixel 7) no Chromium.
- **Lighthouse no domínio de produção:** só rodou localmente. Sem compressão, o mobile ficou em 83 por causa do CSS não comprimido e do CLS da intro, já corrigido. O Netlify serve com compressão.

---

## 4. Decisões de performance (orçamento)

- **Partículas douradas** só em desktop com mouse e largura ≥ 1024 px, a 30 fps e DPR 1. Pausam quando o hero sai da tela ou a aba fica oculta. Ficam desligadas com movimento reduzido, Data Saver ou `deviceMemory ≤ 4`.
  - Motivo: na primeira medição, o celular com CPU 4× mais lenta chegava a 32% de CPU ociosa. Depois da restrição, caiu para 0,1%.
- **Todos os loops do hero** (refletores, varredura de luz, bola do scroll, marquees) congelam fora da tela via IntersectionObserver.
- O "ping" do botão flutuante do WhatsApp toca 3 vezes e para, em vez de pulsar para sempre.
- **Intro:** usa só transform e opacity (sem CLS). Pode ser pulada com qualquer clique, tecla, roda ou toque. Aparece uma vez por sessão e nunca com movimento reduzido. Dura no máximo 2 s.
- **Peso:**
  - fontes: 103 KB (subset WOFF2 self-hosted);
  - CSS: 15 KB gzip; JS: 8 KB gzip; HTML: 12 KB gzip;
  - transferência inicial: ~560 KB no mobile, a maior parte miniaturas WebP da parede de fotos.

---

## 5. Checklist para publicação em produção

1. [ ] Cliente responde P1–P6 (principalmente o e-mail e a aprovação do formulário via WhatsApp).
2. [ ] Revisar o deploy preview do Netlify a partir da branch, sem publicar em produção.
3. [ ] Testar no deploy preview:
   - [ ] iPhone real (Safari);
   - [ ] Android intermediário real (Chrome);
   - [ ] Firefox desktop.
4. [ ] No celular real:
   - [ ] o WhatsApp abre com a mensagem pré-preenchida (botão flutuante, contato e formulário);
   - [ ] o Instagram abre o perfil correto.
5. [ ] Rodar o Lighthouse no domínio de preview e conferir LCP, CLS e INP.
6. [ ] Validar o JSON-LD no Rich Results Test e a pré-visualização Open Graph (WhatsApp, Instagram, LinkedIn).
7. [ ] Confirmar o domínio final:
   - [ ] se mudar de `insidefootbal.netlify.app`, atualizar canonical, `og:url`, `og:image`, sitemap e robots.
8. [ ] Confirmar no Netlify que `_headers` (cache e segurança) e `_redirects` foram aplicados: `/docs/`, `/tests/` e `/README.md` devem responder 404.
9. [ ] Merge na branch principal **somente com autorização**.
