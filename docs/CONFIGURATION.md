# Configuração

## Variáveis de ambiente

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

## API, banco e Mercado Pago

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

Passo a passo de produção em [DEPLOY.md](DEPLOY.md).

Use credenciais de teste em homologação e credenciais de produção somente nos
Secrets do ambiente. A plataforma cobra por plano (Essencial R$ 49,90,
Profissional R$ 89,90, Escala R$ 149,90), com 14 dias de teste. O valor efetivo
de cada barbearia fica em `monthlyFeeCents`, o que permite manter assinaturas
antigas no preço original. Em cada checkout do cliente, `marketplace_fee` recebe
1% do valor total do serviço; o sinal configurado precisa ser suficiente para
essa comissão.
