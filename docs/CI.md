# CI e guardrails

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

Evidência da auditoria dos workflows: [docs/evidence/base-actions-guardrails.png](evidence/base-actions-guardrails.png).
