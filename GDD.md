# 🎮 GAME DESIGN DOCUMENT (GDD)
# Journey of Value — Interactive Experience

## 🧠 1. VISÃO GERAL
- **Tipo:** Plataforma 2D narrativa
- **Plataforma:** Web (Google Antigravity)
- **Duração:** 1–3 minutos (MVP) / 5–8 minutos (completo)
- **Objetivo:** Representar a jornada de decisão do cliente de forma interativa e emocional.

## 🎯 2. OBJETIVO DO JOGADOR
Guiar o avatar através de um mundo simbólico até alcançar clareza e transformação.
- **Vitória** = completar a fase ou jornada.
- Não há “derrota” tradicional — apenas reinício rápido (sem telas de game over punitivas).

## 👤 3. PERSONAGEM PRINCIPAL
Representa o cliente potencial.
- **Estados visuais (Evolução pelo brilho):**
  - 🔹 Opaco / fraco (desinformado)
  - 🔹 Com brilho leve (curioso)
  - 🔹 Luminoso (confiante)
  - 🔹 Radiante (transformado)
- O brilho do personagem aumenta ao coletar *Insights* pelo cenário.

## 🕹️ 4. CONTROLES
- **Desktop:** `←` `→` (Mover), `↑` ou `Espaço` (Pular)
- **Mobile (Touch):** Botões virtuais laterais ou Toque na tela para pular.
- *Nota: Antigravity favorece interações simples.*

## 🧩 5. MECÂNICA CENTRAL (Core Loop)
Mover → Explorar → Coletar insights → Superar obstáculos → Evoluir → Avançar.

## 💡 6. ITENS COLETÁVEIS (Insight Orbs)
- **Função:** Geram pontuação, fornecem feedback visual de evolução, e desbloqueiam elementos do mapa.
- **Comportamento:** Flutuam levemente, pulsam luz, e produzem sons suaves e harmônicos (chimes) ao serem coletados.

## 🧱 7. OBSTÁCULOS SIMBÓLICOS
| Elemento | Significado | Mecânica |
| :--- | :--- | :--- |
| Cabos/Fios soltos | Sobrecarga | Bloqueiam o salto e o avanço |
| Barreiras | Crenças limitantes | Exigem encontrar uma rota ou switch alternativo |
| Buracos | Medo | Exigem precisão ou pulo duplo |
| Plataformas móveis | Instabilidade | Timing e paciência |

## 🗺️ 8. DESIGN DA FASE 1 — AWARENESS
- **Tema:** Cidade da Indiferença
- **Visual:** Fundo escuro, Luzes isoladas, Outdoors com dúvidas existenciais, Pouco movimento no ambiente.
- **Layout do Fluxo:**
  - **Seção 1 (Introdução):** Caminho simples, ensina o movimento. Mensagem implícita: normalidade.
  - **Seção 2 (Primeira disrupção):** Pequeno buraco. Primeira mensagem (Ex: "Algo não está certo.").
  - **Seção 3 (Confusão):** Múltiplas plataformas, cabos atravessando o trajeto. Insights espalhados.
  - **Seção 4 (Descoberta):** Fundo começa a iluminar. Maior frequência de insights. Avatar mais brilhante.
  - **Seção 5 (Saída):** Portal de luz (ou ponte mágica). Mensagem final: "Talvez exista uma solução."

## 🌌 9. DIREÇÃO DE ARTE
- **Estilo:** Futurista minimalista, Cinemático, Atmosfera emocional. Silhuetas simples com luz forte/neon.
- **Paleta (Fase 1 - Aware):** Azul profundo, Roxo escuro, Rosa neon (destaques), Amarelo (Insights).

## 🎧 10. ÁUDIO
- **Ambiente:** Drone suave (Tech house minimal progressivo), sons urbanos distantes.
- **Feedback:** Som cristalino para coletas, efeito harmônico crescente no portal final.

## 🖥️ 11. HUD (Interface)
- **Minimalista:** Nome da Fase (ex: AWARE), Barra de progresso horizontal, Contador de Insights. Sem excessos.

## 🧲 12. MECÂNICAS IDEAIS (Foco Antigravity)
- **Gravidade suave e previsível:** Física de pulo leve (estilo *Celeste*, sem inércia pesada).
- **Interações contextuais:** Pontes que se formam ao chegar perto, luzes que acendem ao coletar, plataformas que reagem ao jogador.
- **Física leve:** Elementos flutuantes, orbs que oscilam de forma sinusoidal (`Math.sin()`).
- **Gatilhos Invíseis (Triggers):** Tocar música, exibir balão de texto, revelar plataforma.
- **Evitar:** Combate complexo, sistemas de inventário pesados, punição por erro (Hit = Volta rápido).

## 💎 13. MECÂNICAS DE IMPACTO
- **Evolução do Mundo:** Acender luzes da cidade conforme avança.
- **Construção Dinâmica (`Insight Threshold`):** Ao coletar *X* insights, uma nova rota ou ponte mágica aparece recompensando a exploração ativa.

## 📊 14. TELA FINAL (Resultado / Lead)
Após completar a fase: Tela de Diagnóstico.
- **Texto:** “Você está na fase de Consciência. Você percebe que algo precisa mudar, mas ainda não identificou a solução ideal.”
- **Call to Action (CTA):** “Receba uma análise completa personalizada.” -> Botão com Formulário/Lead gen.

---
🚀 **Objetivo de Execução Atual (MVP para validação rápida):**
Foco exclusivo em fechar a **Fase 1 completa (AWARENESS)** com visual polido, feedbacks sonoros claros, diagnóstico de final de fase e captura de lead.
