# Arquitetura do RPG — Baseline

**Status:** proposta consolidada para orientar a implementação  
**Branch de referência:** `main`  
**Escopo:** arquitetura técnica da plataforma; não define regras narrativas ou conteúdo do universo.

## 1. Visão do produto

A aplicação será uma plataforma web para RPG de mesa clássico, com sessões multiplayer e modelo de jogo híbrido. O mestre conduz a experiência: apresenta cenas, interpreta NPCs, controla acontecimentos, administra desafios e decide quando aplicar as regras. Os jogadores interpretam seus personagens, declaram intenções e tomam decisões que influenciam a história.

A tecnologia deve apoiar a mesa, não substituir o mestre nem automatizar a narrativa. O sistema oferece ferramentas, estado compartilhado e resolução mecânica quando aplicável.

## 2. Decisões arquiteturais confirmadas

| Área | Decisão |
|---|---|
| Plataforma | Aplicação web, acessível pelo navegador |
| Modelo de jogo | Híbrido: exploração/interação flexível e combate ou desafios estruturados quando definidos pelo sistema e pelo mestre |
| Voz | Salas de voz por sessão |
| Hospedagem | Serviços gerenciados inicialmente |
| Condução narrativa | Mestre como autoridade narrativa e coordenador da sessão |
| Código e documentação | Repositório GitHub como fonte oficial |

## 3. Princípios de engenharia

- Código limpo, legível e consistente.
- Separação de responsabilidades e baixo acoplamento.
- SOLID, DRY e KISS aplicados com pragmatismo.
- Regras de negócio independentes de interface e fornecedor de infraestrutura.
- Integridade referencial, consistência transacional e migrações versionadas.
- Segurança por padrão, menor privilégio e autorização no servidor.
- Testes automatizados para regras, serviços e fluxos críticos.
- Observabilidade, logs úteis e tratamento explícito de erros.
- Documentação atualizada junto das mudanças.
- Não introduzir microsserviços antes de existir necessidade operacional demonstrável.

## 4. Arquitetura inicial

Adotar um **monólito modular** com fronteiras explícitas. A separação lógica inicial será:

1. **Identidade e acesso:** contas, perfis, autenticação, autorização e associação a campanhas.
2. **Campanhas e sessões:** criação de campanhas, salas, participantes, convites, estado e ciclo de vida das sessões.
3. **Experiência narrativa:** cenas, notas privadas do mestre, informações públicas/secretas, NPCs e ferramentas de condução.
4. **Personagens e conteúdo:** fichas, atributos, habilidades, condições, inventário e equipamentos. O conteúdo narrativo será integrado conforme especificação do responsável pela história.
5. **Motor de regras:** validação e resolução de ações, testes, combate e progressão. Deve ser independente do banco, transporte realtime e interface.
6. **Multiplayer e eventos:** presença, sincronização de estado e distribuição de eventos da sessão.
7. **Comunicação:** chat e integração com salas de voz.
8. **Auditoria e histórico:** registro de eventos relevantes, alterações e resultados que precisem ser consultados posteriormente.

Esses módulos são fronteiras de domínio dentro da aplicação, não serviços independentes neste estágio.

## 5. Stack tecnológica proposta

A stack abaixo é a escolha inicial recomendada e deverá ser validada em um protótipo técnico antes de ser considerada imutável.

| Camada | Tecnologia proposta | Responsabilidade |
|---|---|---|
| Aplicação web | Next.js + React + TypeScript | Interface e endpoints/BFF quando apropriado |
| Componentes e estilos | Tailwind CSS | Apresentação consistente |
| Validação de contratos | Zod | Validação de entradas e contratos compartilhados |
| Backend gerenciado | Supabase | Auth, PostgreSQL, Storage e Realtime |
| Banco relacional | PostgreSQL (Supabase) | Persistência transacional |
| Eventos realtime | Supabase Realtime | Broadcast e presença; não substitui persistência |
| Voz | LiveKit Cloud + WebRTC | Salas de áudio em tempo real |
| Testes unitários | Vitest | Domínio e serviços |
| Testes ponta a ponta | Playwright | Jornadas críticas no navegador |
| Versionamento | GitHub | Código, documentação, revisões e histórico |

### Critérios de uso

- O Supabase será usado para identidade, persistência, políticas de acesso, arquivos e eventos em tempo real.
- O LiveKit será responsável pelo transporte de áudio. Supabase Realtime poderá sinalizar convites, estado da sala ou metadados, mas não transportará áudio.
- Chaves administrativas e segredos nunca serão enviados ao navegador.
- A escolha e o custo dos planos gerenciados serão avaliados antes de abrir o acesso público.

## 6. Autoridade e consistência do jogo

O cliente web nunca será autoridade final para operações sensíveis.

- O servidor valida ações, permissões, transições de estado e resultados mecânicos.
- O mestre possui permissões específicas de coordenação, mas suas ações também são autenticadas e auditáveis.
- Jogadores só podem alterar dados de seus personagens dentro das regras e permissões da campanha.
- Resultados de testes, combate, inventário e recursos não devem ser aceitos apenas porque o navegador os enviou.
- Eventos realtime notificam os clientes; o estado persistido no banco ou no serviço autoritativo continua sendo a referência.
- Ações críticas devem ser idempotentes quando houver risco de repetição por reconexão ou retry.

## 7. Modelo de sessão e experiência

Cada sessão terá, conceitualmente:

- uma campanha associada;
- um mestre responsável;
- participantes e personagens vinculados;
- estado de sessão e cena atual;
- canais de comunicação;
- estado compartilhado de mapa/elementos quando habilitado;
- informações públicas e informações privadas do mestre;
- histórico de eventos relevantes.

O mestre deverá conseguir administrar a sessão durante o jogo, sem depender de um editor separado para operações comuns. A interface deve distinguir claramente informações visíveis aos jogadores das informações exclusivas do mestre.

O sistema deve permitir diferentes estilos de mesa: movimentação livre, mapas com grade ou condução predominantemente narrativa. O mapa é uma ferramenta, não uma imposição.

## 8. Comunicação

### Chat

Planejar chat da sessão, mensagens privadas conforme permissões, mensagens de sistema e histórico persistido. O Realtime distribui novas mensagens; o PostgreSQL mantém o histórico.

### Voz

Cada sessão poderá ter uma sala de voz LiveKit. A interface deverá oferecer:

- solicitação explícita de permissão de microfone;
- seleção e teste de dispositivo;
- ativar/desativar microfone;
- indicador de participante falando;
- controle de volume por participante;
- tratamento de entrada, saída e reconexão;
- estados claros de erro e permissão negada.

A autorização para entrar em uma sala de voz deve ser emitida pelo backend após validar a participação na sessão. Tokens LiveKit devem ser temporários e emitidos no servidor. A primeira versão usará salas tradicionais; áudio espacial fica fora do escopo inicial.

## 9. Segurança e dados

- Aplicar Row Level Security (RLS) em tabelas expostas pelo Supabase.
- Definir políticas por usuário, campanha, sessão e papel (mestre/jogador).
- Tratar notas do mestre, segredos e dados privados como recursos separados ou protegidos por políticas específicas.
- Validar toda entrada no servidor; não confiar em valores de papel, proprietário ou resultado enviados pelo cliente.
- Nunca expor service-role keys, tokens de servidor ou credenciais LiveKit no frontend.
- Usar migrações SQL versionadas e revisadas.
- Definir estratégia de backup, retenção e recuperação antes de produção.
- Minimizar dados pessoais e documentar sua finalidade e retenção.

## 10. Qualidade e fluxo de desenvolvimento

- TypeScript com modo estrito.
- Lint, formatação e verificação de tipos automatizados.
- Testes unitários para o motor de regras, sem dependência de Supabase ou navegador.
- Testes de integração para persistência, autorização e eventos.
- Testes ponta a ponta para cadastro, entrada em sessão, chat e voz.
- Pull requests para mudanças relevantes; commits pequenos e descritivos.
- Segredos e arquivos locais fora do Git.
- Decisões arquiteturais relevantes registradas em ADRs.

## 11. Fora do escopo inicial

- Microsserviços.
- Aplicativo desktop nativo.
- Áudio espacial.
- Substituição do mestre por IA ou narração automatizada.
- Mundo persistente autônomo no estilo MMORPG.
- Otimizações de escala sem métricas que as justifiquem.

## 12. Fases sugeridas

1. **Fundação:** estrutura do projeto, convenções, CI, documentação e decisões técnicas.
2. **Identidade e campanhas:** Supabase Auth, perfis, campanhas, papéis e políticas RLS.
3. **Sessões multiplayer:** salas, participantes, presença e eventos.
4. **Comunicação:** chat persistido e salas de voz LiveKit.
5. **Ferramentas do mestre:** cenas, informações privadas, mapa e controle de sessão.
6. **Motor de regras:** implementar apenas após receber e consolidar as definições do sistema de jogo e do conteúdo narrativo.
7. **Experiência integrada:** testes de mesa, balanceamento, observabilidade e preparação para produção.

## 13. Dependências e pontos a validar

- Receber as definições narrativas e de personagens do responsável pela história antes de modelar conteúdo específico.
- Validar o modelo híbrido com um protótipo de sessão real.
- Prototipar Supabase Realtime e LiveKit juntos, especialmente reconexão, permissões e custos.
- Definir limites de tamanho de sessão, retenção de chat e política de gravação de áudio. A gravação não será habilitada por padrão.
- Definir os papéis e a matriz de permissões detalhada antes de publicar as primeiras tabelas.

## 14. Princípio central

A plataforma existe para viabilizar e enriquecer uma experiência colaborativa de RPG clássico. O mestre coordena o mundo, a narrativa e os desafios; os jogadores interpretam personagens e tomam decisões com consequências. A tecnologia organiza a sessão, oferece ferramentas e aplica as regras acordadas, sem retirar a autoridade narrativa do mestre ou a autonomia dos jogadores.
