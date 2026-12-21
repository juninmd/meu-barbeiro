<div align="center">

<img src=".github/assets/icon.svg" alt="Ícone do Meu Barbeiro: tesoura sobre fundo escuro" width="96" height="96" />

# ✂️ Meu Barbeiro

**A solução completa para gestão de barbearias e agendamentos.**<br/>
Link exclusivo para o cliente marcar horário, sinal online e lembretes automáticos.

[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/meu-barbeiro/validate.yml?branch=master&style=for-the-badge&label=validate)](https://github.com/juninmd/meu-barbeiro/actions/workflows/validate.yml)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

<img src=".github/assets/screenshots/home.png" alt="Tela de entrada única do Meu Barbeiro com e-mail ou usuário, senha e abas Entrar e Criar conta" width="860" />

</div>

> Agendamento online com link exclusivo para cada barbearia. Para ver o app em um minuto: `pnpm install && pnpm dev`.

## 📝 Descrição

O **Meu Barbeiro** é uma plataforma que simplifica a vida de barbeiros e clientes. Com agendamento online, gestão de serviços e controle financeiro, permitimos que o profissional foque no que faz de melhor: a arte da barbearia.

## 🖼️ Tour

<table>
<tr>
<td width="50%"><img src=".github/assets/screenshots/cliente-agendar.png" alt="Tela de agendamento do cliente com o próximo horário confirmado e o passo 1 de 3 de um novo agendamento" /><br/><b>Agendar</b> &ndash; o cliente vê o próximo horário e inicia um novo agendamento em três passos.</td>
<td width="50%"><img src=".github/assets/screenshots/barbeiro-hoje.png" alt="Painel do barbeiro com contadores de clientes do dia e o próximo cliente da sequência" /><br/><b>Hoje</b> &ndash; contadores do dia e o próximo cliente da fila.</td>
</tr>
<tr>
<td width="50%"><img src=".github/assets/screenshots/admin-liberacoes.png" alt="Painel do administrador com a lista de pedidos de liberação de estabelecimento e botões Aprovar e Recusar" /><br/><b>Administrador</b> &ndash; aprova quem pode cadastrar o estabelecimento.</td>
<td width="50%"><img src=".github/assets/screenshots/cadastrar-estabelecimento.png" alt="Formulário de cadastro do estabelecimento liberado pelo administrador" /><br/><b>Cadastro do estabelecimento</b> &ndash; nome, link próprio e endereço.</td>
</tr>
</table>

<details>
<summary>🖥️ Mais telas: entrada no celular e agenda do barbeiro</summary>

| Entrada (celular) | Agenda do barbeiro |
|---|---|
| <img src=".github/assets/screenshots/login-mobile.png" alt="Tela de entrada única no celular" width="260" /> | <img src=".github/assets/screenshots/barbeiro-agenda.png" alt="Agenda e disponibilidade semanal do barbeiro com horários de início e fim por dia" width="420" /> |

</details>

<sub>Capturas feitas no modo mock (`pnpm dev`) com dados fictícios.</sub>

## ✨ Funcionalidades

- **Agendamento Online**: Link exclusivo para clientes marcarem horário.
- **Gestão de Serviços**: Cadastro de cortes, barbas e tratamentos com preços e durações.
- **Painel Administrativo**: Visão geral do dia, semana e faturamento.
- **Notificações**: Lembretes automáticos para evitar faltas.
- **Página pública da barbearia** (`/b/{slug}`): serviços, equipe, horários com "aberto agora", avaliações e como chegar, sem login; link para copiar/WhatsApp e QR Code para o balcão.
- **Pacotes pré-pagos**: N sessões por preço fechado com validade; venda no balcão, saldo do cliente e baixa por atendimento.
- **Pesquisa de satisfação**: o cliente avalia o atendimento concluído (1–5 + comentário); a equipe acompanha média e comentários. Comparativo em [docs/COMPETITIVE_ANALYSIS.md](docs/COMPETITIVE_ANALYSIS.md).
- **SaaS multi-barbearia**: identidade, endereço, horários e política de sinal por estabelecimento.
- **Planos e teste grátis**: Essencial R$ 49,90, Profissional R$ 89,90 e Escala R$ 149,90, com 14 dias de teste, limites de equipe e modo leitura ao vencer. Detalhes em [docs/saas-readiness.md](docs/saas-readiness.md).
- **Equipe por convite**: convite por e-mail com token hasheado, expiração, reenvio, revogação e papéis (dono, administrador, barbeiro).
- **Assinatura e backoffice**: troca de plano, checkout e cancelamento no Mercado Pago; MRR, ARR e trials no painel do administrador.
- **Cliente sem senha**: no link público, o cliente entra com nome e WhatsApp e agenda sem criar conta.
- **Mercado Pago**: mensalidade por plano, conexão OAuth do vendedor, sinal online e comissão fixa de 1% por serviço.

## 🛠️ Tech Stack

- **Frontend**: [React 19](https://react.dev/) + [Vite 8](https://vite.dev/)
- **Backend**: Node.js (API)
- **Estilização**: Tailwind CSS v4 — design system **Navalha** ([docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), vitrine em `/design-system`) — tokens em `@theme`, fontes Geist, Geist Mono e Bricolage Grotesque self-hosted (`@fontsource-variable`), componentes e ícones do Sonido (`Tabs`, `Rating`, `Tooltip`, `CommandPalette`), Radix UI (`Dialog`, `DropdownMenu`), `react-day-picker`, tema claro/escuro, animações CSS com `prefers-reduced-motion`, `class-variance-authority`, `clsx`/`tailwind-merge`, `sonner` (avisos), `react-hook-form` + `zod/mini` (validação por campo), TanStack Query (cache do painel admin), `@formkit/auto-animate` (listas) e PWA instalável (`vite-plugin-pwa`)
- **Deployment**: Docker, Nginx e K3s/ArgoCD

## 🚀 Como Rodar Localmente

Pré-requisitos: Node.js 24 (versão usada no CI) e [pnpm](https://pnpm.io) 10 (`corepack enable` ativa a versão fixada em `packageManager`).

1. Clone o repositório:
   ```bash
   git clone https://github.com/juninmd/meu-barbeiro.git
   cd meu-barbeiro
   ```
2. Instale as dependências:
   ```bash
   pnpm install
   ```
3. Inicie o web app em modo de desenvolvimento:
   ```bash
   pnpm dev
   ```

## 🔐 Acesso único e administrador

Há **uma só tela de entrada** para todos: e-mail (ou usuário) e senha. O perfil
não é escolhido na tela; vem do cadastro e é validado pelo servidor.

| Quem | Como entra | O que vê |
|---|---|---|
| **Cliente** | cria a conta em *Criar conta* | agendar, meus horários, perfil |
| **Barbeiro / dono** | cria a conta, pede a liberação em *Meu negócio* e, depois de aprovado, cadastra o estabelecimento | painel da barbearia (hoje, agenda, clientes, produtos, ajustes) |
| **Administrador** | usuário e senha definidos no ambiente | liberações, estabelecimentos e visão da plataforma |

Fluxo do estabelecimento: o usuário cria a conta → *Meu negócio* → **solicita a
liberação** → o administrador **aprova** (ou autoriza direto por e-mail) → o
usuário **cadastra a barbearia** (nome, link `/b/{slug}` e endereço). Cada
aprovação vale para um cadastro; o administrador pode revogá-la.

O modo de desenvolvimento (`pnpm dev`) roda sem API, com contas de teste que
preenchem o formulário ao toque: **admin / admin**, `rafael@demo.local` e
`marina@demo.local` (senha `demo1234`). Os dados ficam no `localStorage` do
navegador. As contas e os dados mock não existem no build de produção.

> [!NOTE]
> O modo mock de `pnpm dev` não precisa de API nem de banco de dados.

Para testar contra a API real, copie `web/.env.example` para `web/.env.local`,
configure `VITE_API_URL` e defina `VITE_ENABLE_MOCKS=false`. Para iniciar web e
API juntos:

```bash
pnpm dev:full
```

## ⚙️ Configuração

### API, banco e Mercado Pago

Copie `api/.env.example` para `api/.env` e configure PostgreSQL, sessão, Google e
Mercado Pago. Gere `SESSION_SECRET` e `TOKEN_ENCRYPTION_KEY` com valores aleatórios;
tokens OAuth dos vendedores são persistidos criptografados.

A imagem da API (`api/Dockerfile`) já roda `prisma migrate deploy` ao iniciar, então
em deploy as migrations são aplicadas automaticamente. Manualmente:

Banco novo:

```bash
pnpm --filter api prisma:migrate:deploy
```

Banco legado já criado antes do Prisma Migrate: confira que ele corresponde ao
schema inicial, marque somente a baseline e depois aplique as demais migrations:

```bash
pnpm --filter api exec prisma migrate resolve --applied 20260717000000_initial
pnpm --filter api prisma:migrate:deploy
```

Na aplicação do Mercado Pago, configure:

- Redirect OAuth: `${API_PUBLIC_URL}/billing/mercado-pago/callback`
- Webhook: `${API_PUBLIC_URL}/billing/mercado-pago/webhook`
- Eventos: `payment` e `subscription_preapproval`

Passo a passo de produção em [docs/DEPLOY.md](docs/DEPLOY.md).

Use credenciais de teste em homologação e credenciais de produção somente nos
Secrets do ambiente. A plataforma cobra por plano (Essencial R$ 49,90,
Profissional R$ 89,90, Escala R$ 149,90), com 14 dias de teste. O valor efetivo
de cada barbearia fica em `monthlyFeeCents`, o que permite manter assinaturas
antigas no preço original. Em cada checkout do cliente, `marketplace_fee` recebe
1% do valor total do serviço; o sinal configurado precisa ser suficiente para
essa comissão.

### Planos, assinatura e equipe

| Rota | Para quem | O que faz |
|---|---|---|
| `/planos` | visitante | preços, comparativo de mercado e FAQ |
| `/barbeiro/equipe` | dono/admin | convites, papéis e limite de profissionais do plano |
| `/barbeiro/assinatura` | dono/admin | plano atual, teste, checkout e cancelamento |
| `/barbeiro/hoje` | dono/admin | checklist de ativação nos primeiros dias |
| `/admin/visao` | operador | contas, liberações e receita (MRR, ARR, trials) |
| `/termos`, `/privacidade` | todos | termos de uso e política de privacidade (LGPD) |

O bloqueio comercial é aplicado no servidor (`api/src/middleware/subscription.ts`):
quando o teste ou a assinatura vence, a equipe continua lendo os dados e o cliente
continua agendando, mas a edição de serviços, produtos, equipe e configurações
responde `402 SUBSCRIPTION_REQUIRED`. Cobrança, login, convites e remoção de
equipe nunca são bloqueados. O aceite de convite exige o e-mail convidado.

### Variáveis de ambiente

**API** (`api/.env`):

| Variável | Propósito | Obrigatória / padrão | Exemplo |
|---|---|---|---|
| `DATABASE_URL` | conexão PostgreSQL do Prisma | obrigatória | `postgresql://usuario:senha@localhost:5432/meu_barbeiro` |
| `SESSION_SECRET` | segredo da sessão | obrigatória em `production` | 32+ caracteres aleatórios |
| `TOKEN_ENCRYPTION_KEY` | chave de 32 bytes em base64 para tokens OAuth | obrigatória para Mercado Pago | `openssl rand -base64 32` |
| `FRONTEND_URL` | origem do web (CORS e redirecionamentos) | padrão `http://localhost:5173` | `https://barbeiro.example.com` |
| `APP_PUBLIC_URL` | URL usada nos links de agendamento e convites | padrão `FRONTEND_URL` | `https://barbeiro.example.com` |
| `API_PUBLIC_URL` | URL pública da API (OAuth e webhook) | padrão `http://localhost:3333` | `https://api.example.com` |
| `CORS_ORIGINS` | origens permitidas, separadas por vírgula | padrão `FRONTEND_URL` | `https://app.example.com,https://admin.example.com` |
| `TRUST_PROXY` | confia no `X-Forwarded-For` do proxy | padrão `1`; `false` desliga | `1` |
| `LOG_LEVEL` | verbosidade dos logs JSON | padrão `info` | `warn` |
| `APP_VERSION`, `GIT_COMMIT` | versão exposta em `/health/version` | opcionais | `1.2.0`, SHA curto |
| `PORT` | porta HTTP da API | padrão `3333` | `3333` |
| `DEFAULT_BARBERSHOP_SLUG` | barbearia usada quando a requisição não envia slug | padrão `barbearia-central` | `barbearia-central` |
| `RESEND_API_KEY`, `EMAIL_FROM` | envio de convites por e-mail | opcionais | chave do Resend |
| `EMAIL_WEBHOOK_URL` | provedor de e-mail genérico via webhook | opcional | `https://hooks.example.com/mail` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | login com Google | opcionais; sem eles o login Google fica desativado | credenciais OAuth do Google |
| `TELEGRAM_BOT_TOKEN` | liga o bot do Telegram | opcional | token fornecido pelo BotFather |
| `REMINDERS_ENABLED` | lembretes automáticos (exige `TELEGRAM_BOT_TOKEN`) | padrão `false`; só `true` liga | `false` |
| `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_CLIENT_ID`, `MERCADO_PAGO_CLIENT_SECRET`, `MERCADO_PAGO_WEBHOOK_SECRET` | credenciais da aplicação Mercado Pago | obrigatórias para cobrança e OAuth | credenciais de teste em homologação |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL` | conta do administrador da plataforma, criada/atualizada ao iniciar a API | `ADMIN_PASSWORD` obrigatória em `production` (mín. 12 caracteres); sem ela nenhuma conta é criada. Usuário padrão `admin` | `ADMIN_PASSWORD=<senha longa em Secret>` |
| `ENABLE_DEV_LOGIN` | login de desenvolvimento na API | opcional; ignorado em `production` | `true` |

**Web** (`web/.env.local`):

| Variável | Propósito | Obrigatória / padrão | Exemplo |
|---|---|---|---|
| `VITE_API_URL` | URL da API fora do modo mock | padrão `/api` | `http://localhost:3333` |
| `VITE_ENABLE_MOCKS` | acesso mock no `vite dev` | padrão ligado; `false` desliga | `false` |
| `VITE_BARBERSHOP_SLUG` | barbearia quando a URL não está no formato `/b/{slug}` | padrão `barbearia-central` | `barbearia-central` |

## 🧭 Como funciona

```mermaid
flowchart LR
  App["web/src/main.tsx<br/>React + Vite"] --> Repo["web/src/lib/repository.ts"]
  Repo -->|"mockEnabled (só vite dev)"| Local[("localStorage<br/>dados mock")]
  Repo -->|"VITE_API_URL"| Express["api/src/app.ts<br/>Express"]
  Express --> Routes["api/src/routes/*.routes.ts"]
  Routes --> Services["api/src/services/"]
  Routes --> DB[("PostgreSQL<br/>api/prisma/schema.prisma")]
  Services --> DB
  Routes --> MP["api/src/integrations/mercado-pago.ts"]
  Services --> Bot["api/src/services/telegram.service.ts"]
```

- O mock só existe em `vite dev` (`import.meta.env.DEV`): o build de produção não inclui as contas de teste nem os dados fictícios.
- Senhas são guardadas com `scrypt` (sal por senha, `api/src/lib/password.ts`); o login tem limite de tentativas por IP e usuário e a resposta é a mesma para usuário inexistente e senha errada.
- `POST /barbershops` só aceita quem foi aprovado pelo administrador (`/admin/*` exige `platformAdmin`).
- Tokens OAuth dos vendedores são cifrados com AES-256-GCM (`api/src/lib/secrets.ts`) usando `TOKEN_ENCRYPTION_KEY`.
- Os lembretes só são agendados quando há `TELEGRAM_BOT_TOKEN` e `REMINDERS_ENABLED=true` (`api/src/server.ts`).

## ✅ Validação

Comandos de desenvolvimento, todos na raiz do repositório:

```bash
pnpm install                              # instala dependências do workspace (api e web)
pnpm dev                                  # web em http://localhost:5173 com acesso mock
pnpm dev:full                             # web e API juntos (exige PostgreSQL e api/.env)
pnpm lint                                 # ESLint do web, com zero avisos
pnpm test                                 # testes do api (tsx --test) e do web (Vitest)
pnpm build                                # tsc do api e build de produção do web
pnpm --filter web exec playwright install chromium  # instala o navegador do E2E (uma vez)
pnpm test:e2e                             # suíte Playwright, sobe o web em 127.0.0.1:5173
pnpm test:e2e:report                      # abre o relatório HTML do último run e2e
pnpm --filter api prisma:migrate:deploy   # aplica as migrations no banco de api/.env
pnpm --filter api prisma:generate         # regenera o client do Prisma
```

## 🔒 CI e guardrails (base-actions)

Os workflows em `.github/workflows/` seguem o padrão do [juninmd/base-actions](https://github.com/juninmd/base-actions):

| Workflow | Gatilho | O que faz |
|---|---|---|
| `validate.yml` | `pull_request`, push em `main`/`master` | Chama `reusable-validate.yml@main`: testes, lint, build, auditoria de dependências e detecção de segredos no diff do PR |
| `ci.yml` | `pull_request`, push em `main`/`master`, `workflow_dispatch` | Lint/build/testes, build de produção do web e migrations + seed em PostgreSQL limpo |
| `security.yml` | push em `main`/`master`, `workflow_dispatch` | Chama `reusable-security-scan.yml@main`: Gitleaks (ruleset central) e TruffleHog no histórico git |
| `sast.yml` | push em `main`/`master`, `workflow_dispatch` | Chama `reusable-sast.yml@main`: TruffleHog, Trivy, Semgrep (inicialmente não bloqueante) e zizmor |
| `comments-scan.yml` | eventos de `issues`, `issue_comment`, `pull_request_review` e `pull_request_review_comment`, `workflow_dispatch` | Chama `reusable-comments-scan.yml@main`: varre segredos em issues, PRs, comentários, reviews e releases |
| `docker-build.yml` | push em `master`, `workflow_dispatch` | Publica as imagens web e API no GHCR |
| `release-drafter.yml` | push em `main`/`master`, eventos de PR | Atualiza o rascunho de release a partir de `.github/release-drafter.yml` |

Regras aplicadas aos workflows:

- Workflows reutilizáveis e composite actions do `base-actions` são referenciados por `@main` (nunca por SHA).
- Actions de terceiros são fixadas por SHA de commit de 40 caracteres, com a tag em comentário.
- `permissions:` explícito no topo de todos os workflows, com o mínimo necessário por job (inclusive `issues: read` e `pull-requests: read` no `comments-scan`).
- `timeout-minutes` em todos os jobs com runner e `concurrency` com `cancel-in-progress: true` nos fluxos de PR.
- Nenhum cron próprio nos workflows de segurança: a automação central do `base-actions` cuida da agenda.
- `validate-pr` roda somente em `pull_request`, nunca em `pull_request_target`.

Evidência da auditoria dos workflows: [docs/evidence/base-actions-guardrails.png](docs/evidence/base-actions-guardrails.png).

## 📦 Deployment

A versão web é servida via **Nginx** no cluster **K3s**.

- **URL Web**: [https://barbeiro.antonio-code.duckdns.org](https://barbeiro.antonio-code.duckdns.org)
- **ArgoCD**: [https://argocd.antonio-code.duckdns.org](https://argocd.antonio-code.duckdns.org)

## 🤝 Contribuição

Este repositório ainda não tem guia de contribuição. Antes de mudar o código, leia o `AGENTS.md`, que descreve a stack e os comandos.

## ⚠️ Limitações conhecidas

- O modo mock guarda os dados no `localStorage` do navegador: não há sincronização entre dispositivos e ele existe apenas em `vite dev`.
- Os lembretes automáticos não enviam nada sem `TELEGRAM_BOT_TOKEN` e `REMINDERS_ENABLED=true`.
- Sinal e assinatura só funcionam com credenciais do Mercado Pago e webhook configurados na aplicação.
- As capturas de tela foram feitas no modo mock com dados fictícios.

## 📄 Licença

MIT. O arquivo `LICENSE` ainda não foi adicionado ao repositório.
