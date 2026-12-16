import { expect, it } from 'vitest'
import { establishmentSchema, loginSchema, passwordChangeSchema, registerSchema } from './schemas'
it('valida login, cadastro e estabelecimento com as mensagens em português', () => {
  expect(loginSchema.safeParse({ identifier: '  ', password: 'x' }).error?.issues[0]?.message).toBe('Informe seu e-mail ou usuário.')
  expect(loginSchema.safeParse({ identifier: ' a@b.co ', password: 'x' }).data?.identifier).toBe('a@b.co')
  expect(registerSchema.safeParse({ name: 'Jo', email: ' x ', password: '12345678' }).error?.issues[0]?.message).toBe('Informe um e-mail válido.')
  expect(registerSchema.safeParse({ name: 'Jo', email: ' a@b.co ', password: '12345678' }).data?.email).toBe('a@b.co')
  expect(registerSchema.safeParse({ name: 'Jo', email: 'a@b.co', password: '123' }).error?.issues[0]?.message).toBe('A senha deve ter pelo menos 8 caracteres.')
  expect(establishmentSchema.safeParse({ name: 'Barb', slug: 'Ab C' }).error?.issues[0]?.message).toBe('Use só letras minúsculas, números e hífens.')
  expect(establishmentSchema.safeParse({ name: 'Barb', slug: 'abc' }).success).toBe(true)
  expect(passwordChangeSchema.safeParse({ currentPassword: '', newPassword: '12345678' }).success).toBe(false)
})
