import * as z from 'zod/mini'

/*
 * Regras espelham as da API (api/src/routes/*.ts): o servidor continua sendo a autoridade.
 * `zod/mini` tem a mesma validação do `zod` com API funcional e tree-shaking: o login,
 * que está no bundle inicial, deixa de carregar ~80 kB do zod completo.
 */
export const passwordRule = z.string().check(z.minLength(8, 'A senha deve ter pelo menos 8 caracteres.'), z.maxLength(128, 'Use no máximo 128 caracteres.'))

export const loginSchema = z.object({
  identifier: z.string().check(z.trim(), z.minLength(1, 'Informe seu e-mail ou usuário.')),
  password: z.string().check(z.minLength(1, 'Informe sua senha.')),
})

export const registerSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, 'Informe seu nome.'), z.maxLength(80, 'Use no máximo 80 caracteres.')),
  email: z.pipe(z.string().check(z.trim()), z.email('Informe um e-mail válido.')),
  password: passwordRule,
})

export const establishmentRequestSchema = z.object({
  note: z.string().check(z.trim(), z.minLength(3, 'Conte qual é o seu estabelecimento.'), z.maxLength(300, 'Use no máximo 300 caracteres.')),
})

export const establishmentSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(3, 'O nome precisa ter ao menos 3 letras.'), z.maxLength(80, 'Use no máximo 80 caracteres.')),
  slug: z.string().check(z.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use só letras minúsculas, números e hífens.'), z.minLength(3, 'O link precisa ter ao menos 3 caracteres.'), z.maxLength(60, 'Use no máximo 60 caracteres.')),
  address: z.optional(z.string().check(z.trim(), z.maxLength(160, 'Use no máximo 160 caracteres.'))),
})

export const passwordChangeSchema = z.object({
  currentPassword: z.string().check(z.minLength(1, 'Informe a senha atual.')),
  newPassword: passwordRule,
})
