<div align="center">

<img src=".github/assets/icon.svg" alt="Ícone do Meu Barbeiro: tesoura sobre fundo escuro" width="96" height="96" />

# Meu Barbeiro

**Agenda online e gestão para barbearias.**<br/>
O cliente marca pelo link da barbearia, paga o sinal e recebe o lembrete. O barbeiro cuida do dia, da equipe e do caixa.

[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/meu-barbeiro/validate.yml?branch=master&style=flat-square&label=validate)](https://github.com/juninmd/meu-barbeiro/actions/workflows/validate.yml)
[![React 19](https://img.shields.io/badge/web-React_19-149eca?style=flat-square&logo=react&logoColor=white)](web/package.json)
[![Node.js 24](https://img.shields.io/badge/api-Node.js_24-339933?style=flat-square&logo=nodedotjs&logoColor=white)](api/package.json)
[![PostgreSQL](https://img.shields.io/badge/banco-PostgreSQL-4169e1?style=flat-square&logo=postgresql&logoColor=white)](api/prisma/schema.prisma)

[Tour](#tour) · [Recursos](#recursos) · [Rodar](#rodar) · [Como funciona](#como-funciona) · [Desenvolvimento](#desenvolvimento) · [Documentação](#documentação)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/home-dark.png" />
  <img src=".github/assets/screenshots/home.png" alt="Painel do barbeiro em Hoje: próximo cliente, fila de chegada e quanto entrou no dia" width="860" />
</picture>

</div>

## Demo animada

<div align="center">
  <img src=".github/assets/screenshots/meu-barbeiro-demo.gif" alt="Demonstração animada do Meu Barbeiro: login, painel do barbeiro, agenda, alerta sonoro de chegada do cliente nos temas claro e escuro e visão do cliente" width="860" />
</div>

## Tour

<table>
<tr>
<td width="50%" align="center"><img src=".github/assets/screenshots/pagina-publica-celular.png" alt="Página pública da barbearia no celular, com nota, horário de hoje e botão Agendar horário" width="280" /><br/><b>Página pública</b>: o link <code>/b/{slug}</code> mostra serviços, equipe, avaliações e se está aberto agora.</td>
<td width="50%" align="center"><img src=".github/assets/screenshots/cliente-agendar.png" alt="Agendamento no celular, passo 1 de 2, com a lista de serviços e preços" width="280" /><br/><b>Agendar</b>: dois passos, o serviço e depois o dia, o barbeiro e o horário na mesma tela.</td>
</tr>
<tr>
<td width="50%" align="center"><img src=".github/assets/screenshots/chegada-cliente.png" alt="Banner de alerta sonoro no painel do barbeiro avisando que o cliente chegou no salão e no celular" /><br/><b>Alerta de chegada (desktop)</b>: aviso sonoro no salão via Web Audio API + envio imediato ao celular do barbeiro.</td>
<td width="50%" align="center"><img src=".github/assets/screenshots/chegada-cliente-celular.png" alt="Banner de chegada do cliente no celular em 390px sem rolagem horizontal" width="280" /><br/><b>Alerta de chegada (celular)</b>: responsivo em 390 px, com botão de teste/mudo e controle rápido.</td>
</tr>
<tr>
<td><img src=".github/assets/screenshots/barbeiro-agenda.png" alt="Calendário mensal da agenda com os horários de cada dia e os dias fora do expediente" /><br/><b>Agenda</b>: o mês inteiro, com escala semanal e ausências.</td>
<td><img src=".github/assets/screenshots/barbeiro-financeiro.png" alt="Financeiro com faturamento dos últimos 7 dias, ticket médio, faltas e ocupação por horário" /><br/><b>Financeiro</b>: faturamento, ticket médio, faltas e as horas mais cheias.</td>
</tr>
<tr>
<td><img src=".github/assets/screenshots/barbeiro-clientes.png" alt="Lista de fichas de clientes com número de atendimentos" /><br/><b>Clientes</b>: ficha, fidelidade e preferências de cada um.</td>
<td><img src=".github/assets/screenshots/admin-visao.png" alt="Visão da plataforma para o administrador, com contas, estabelecimentos e receita" /><br/><b>Plataforma</b>: quem administra aprova barbearias e acompanha a receita.</td>
</tr>
</table>

Capturas e GIF do app no modo de demonstração, com dados fictícios.

## Recursos

**Para o cliente**
- Agenda pelo link ou QR Code da barbearia, só com nome e WhatsApp, sem criar senha.
- Sinal online pelo Mercado Pago, fila de chegada, horário fixo e avaliação do atendimento.
- Botão **Já cheguei** no agendamento para avisar o barbeiro no salão e no celular.

**Para a barbearia**
- Agenda por profissional, encaixe, escala e ausências.
- **Notificação de chegada em tempo real**: aviso sonoro no salão (Web Audio API, funciona offline) + mensagem imediata no Telegram do barbeiro.
- Pacotes de sessões, clube de assinatura, cartão fidelidade e venda de produtos.
- Fechamento de caixa por período e por barbeiro.
- Equipe por convite, com papéis de dono, administrador e barbeiro.
- Lembretes automáticos pelo Telegram.

**Para quem opera a plataforma**
- Várias barbearias no mesmo sistema, com [planos e 14 dias de teste](docs/saas-readiness.md).
- Liberação de novos estabelecimentos, cobrança por plano e comissão de 1% no sinal online.

**Experiência e performance**
- **PWA instalável** com ícone próprio, atalhos rápidos (`Hoje`, `Agenda`, `Agendar`) e cache `CacheFirst` para fontes.
- **Micro-animações CSS** respeitando `prefers-reduced-motion`, temas claro e escuro, responsivo a partir de 390 px.
- **Code splitting** com chunks de vendor separados (chunk inicial `index.js` em ~38 kB / ~12 kB gzip).

## Rodar

Você precisa de Node.js 24 e pnpm 10 (`corepack enable` ativa a versão certa).

```bash
git clone https://github.com/juninmd/meu-barbeiro.git
cd meu-barbeiro
pnpm install
pnpm dev        # http://localhost:5173
```

O `pnpm dev` abre em modo de demonstração: sem API nem banco, com os dados no navegador. A tela de entrada preenche estas contas ao toque:

| Conta | Senha | Vê |
|---|---|---|
| `marina@demo.local` | `demo1234` | o app do cliente |
| `rafael@demo.local` | `demo1234` | o painel da barbearia |
| `admin` | `admin` | a administração da plataforma |

> [!NOTE]
> As contas e os dados de demonstração não entram no build de produção.

Para usar a API e o PostgreSQL:

```bash
cp api/.env.example api/.env             # DATABASE_URL, SESSION_SECRET e o que mais usar
cp web/.env.example web/.env.local       # VITE_API_URL e VITE_ENABLE_MOCKS=false
pnpm --filter api prisma:migrate:deploy  # cria as tabelas
pnpm dev:full                            # web e API juntos
```

Todas as variáveis, o Mercado Pago e o banco antigo estão em [Configuração](docs/CONFIGURATION.md).

## Como funciona

```mermaid
flowchart LR
  App["web/src/main.tsx<br/>React + Vite"] --> Repo["web/src/lib/repository.ts"]
  Repo -->|"demonstração (só vite dev)"| Local[("localStorage")]
  Repo -->|"VITE_API_URL"| Express["api/src/app.ts<br/>Express"]
  Express --> Routes["api/src/routes/"]
  Routes --> DB[("PostgreSQL<br/>Prisma")]
  Routes --> MP["api/src/integrations/mercado-pago.ts"]
  Server["api/src/server.ts"] -->|"lembretes e horários fixos"| Services["api/src/services/"]
  Services --> DB
  Services --> Bot["Telegram"]
```

- Senhas com `scrypt` e sal por senha; o login limita tentativas e responde igual para usuário inexistente e senha errada.
- Tokens do Mercado Pago dos vendedores são cifrados com AES-256-GCM.
- Quando o teste ou a assinatura vence, a barbearia continua lendo os dados e recebendo agendamentos; só a edição é bloqueada, no servidor.

## Desenvolvimento

```bash
pnpm lint                                           # ESLint do web, zero avisos
pnpm test                                           # testes da API (node:test) e do web (Vitest)
pnpm build                                          # compila a API e o web
pnpm --filter web exec playwright install chromium  # navegador do E2E, uma vez
pnpm test:e2e                                       # Playwright, sobe o web sozinho
```

Antes de mudar o código, leia o [AGENTS.md](AGENTS.md).

## Documentação

| Documento | O que tem |
|---|---|
| [Configuração](docs/CONFIGURATION.md) | variáveis, Mercado Pago e migrations |
| [Acesso e papéis](docs/ACCESS.md) | quem entra, aprovação de barbearias e rotas |
| [Deploy](docs/DEPLOY.md) | produção com Docker, K3s e ArgoCD |
| [Design system Navalha](docs/DESIGN_SYSTEM.md) | tokens e componentes, com vitrine em `/design-system` |
| [CI](docs/CI.md) | workflows e regras |
| [Planos](docs/saas-readiness.md) e [mercado](docs/COMPETITIVE_ANALYSIS.md) | modelo de cobrança e comparativo |

## Limitações conhecidas

- Lembretes só saem com `TELEGRAM_BOT_TOKEN` e `REMINDERS_ENABLED=true`.
- Sinal e assinatura dependem de credenciais e webhook do Mercado Pago.
- No modo de demonstração, os dados não passam de um navegador para outro.

## Licença

Declarada como MIT; o arquivo `LICENSE` ainda não está no repositório.
