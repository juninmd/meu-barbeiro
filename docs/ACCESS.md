# Acesso, papéis e rotas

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

## Planos, assinatura e equipe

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
