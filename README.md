# CVJ Game - The Customer Value Journey

🎮 **Jogue Agora:** [CVJ Game - Online](https://msabinoxd.github.io/cvj-game)

O **CVJ Game** é um mini-game de plataforma educativo em estilo cyberpunk que mapeia a **Jornada de Valor do Cliente (Customer Value Journey)** em 8 fases interativas. Desenvolvido para apresentar de forma lúdica como um Lead se transforma em um Promotor da marca.

## 🌟 Funcionalidades

- **8 Fases Temáticas:** Cada fase do jogo representa uma etapa do funil do Customer Value Journey: 🔴 Aware, 🟠 Engage, 🟡 Subscribe, 🟢 Convert, 🔵 Excite, 🟣 Ascend, ⚫ Advocate, ⚪ Promote.
- **Animações Fluídas (Procedurais):** Diferente de *sprites* estáticos tracionais, os personagens, como o protagonista principal e os inimigos, utilizam corpos articulados com animações procedurais suaves baseadas em funções matemáticas sinusoidais.
- **Efeitos Visuais de Polimento (VFX):** 
  - Partículas dinâmicas de poeira e dissipação ao andar e pular.
  - Efeito de rastro/vulto (*afterimage*) do player para enfatizar suavidade e velocidade de movimento.
  - Arte e Estética visual Cyberpunk com luzes neon e backdrops responsivos (parallax/cidade).
- **Inimigos Variados e Boss:** Inimigos com padrões baseados nos obstáculos da jornada do cliente (ex: robôs de solo lentos representando a "Dúvida" ou a "Objeção", e um *Boss* final épico no nível *Promote*).
- **HUD Completo e Intuitivo:** Controle visual de vida (HP), moedas coletadas para upgrade virtual e pontuação.
- **Diálogos Interativos com NPCs/Sistemas:** Caixas de texto ao longo das fases contextualizando o jogador sobre o neuromarketing a ser batido naquela etapa da jornada.

## 🗺️ Roadmap de Desenvolvimento

### Fase 1: Motor Gráfico, Controle e Level Design Inicial (Concluída ✅)
- [x] Motor de física básica 2D (gravidade vertical, vetor x/y, colisões estáticas).
- [x] Renderização de plataformas em Neon Cyberpunk dinâmicas.
- [x] Implementação arquitetural das 8 fases sequenciais (AWARE até PROMOTE) encapsuladas no motor do jogo.
- [x] Sistemas base do Player: Input de teclado, pulo (duplo pulo *on*), detecção e ataque corpo a corpo.
- [x] Máquina de estado para transições (menus, tela de transição, tela de fim de jogo).

### Fase 2: Polimento Visual, UX das Animações e Feedback Loop (Concluída ✅)
- [x] Substituição de render de blocos simples por render de malha biomecânica articulada com rotações precisas nas pernas/braços.
- [x] Adição do sistema de pó fino debaixo dos pés (dust FX) na tomada de arrasto no solo e pulo.
- [x] Efeito de *Afterimage Trail* opaco/transparente atrás do personagem do player para simular ação ultrarrápida.
- [x] Atualização de inimigos base (morcegos mecânicos, robôs sentinelas) e *Boss* para suporte na animação em juntas flexíveis.

### Fase 3: Camada Sonora e Feedback Auditivo (Próximos Passos ⏳)
- [ ] Implementação de sistema *AudioManager* agnóstico.
- [ ] Trilhas sonoras cyberpunk atmosféricas para os menus (Synthewave relaxante).
- [ ] Músicas de fundo dinâmicas com BPM progressivo pelas 8 fases da jornada.
- [ ] Adição de Efeitos Sonoros (SFX) para *jumps* mecânicos, *hit stop*, danos (*damage clanks*), coletas de coins (*chimes*) e navegação UI.

### Fase 4: Expansão de Gameplay e Integrações de Negócios (Futuro 🚀)
- [ ] Potencialização com novos movimentos para o Player: Deslize rápido (*Dash*) para desviar e ataque *Hacking* especial em fúria.
- [ ] Adição de comportamentos imprevisíveis para novas variações numéricas de capangas e padrões de ataque mais desafiadores do Boss.
- [ ] Dispersão de itens e de *Power-ups* temporários (ex: HP shield, *boost* de score e vida) localizados propositalmente na jornada.
- [ ] Incremento de *Level Design* e rotas de exploração: Plataformas com movimentação mecânica, chão falso, ou armadilhas temporais.
- [ ] Compatibilidade refinada mobile e touch-buttons de arcade virtual.

## 🚀 Como Rodar Localmente

1. Clone o repositório utilizando Git:
```bash
git clone https://github.com/msabinoxd/cvj-game.git
```
2. Abra seu diretório:
```bash
cd cvj-game
```
3. Abra ou sirva o arquivo `index.html` em seu navegador web principal ou utilize ferramentas como a extensão padrão *Live Server* dentro do seu VSCode. Nenhuma biblioteca externa necessária de JavaScript. Puro Vanilla JS e HTML5 Canvas.
