# MedSchedule — Configuração do Supabase

O MedSchedule usa o **Supabase** como backend: autenticação (e-mail/senha) e
banco de dados PostgreSQL para pacientes, consultas e histórico.

## 1. Variáveis de ambiente

O arquivo `.env` já está preenchido com as credenciais do projeto. O Next.js
exige o prefixo `NEXT_PUBLIC_` para variáveis usadas no navegador:

```env
NEXT_PUBLIC_SUPABASE_URL=https://nxuyizkyaxpqcxmtbkpa.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

> As variáveis `VITE_*` foram mantidas apenas por compatibilidade — o Next.js
> não as utiliza.

## 2. Criar o schema do banco

1. Acesse o painel do projeto em [supabase.com](https://supabase.com).
2. Vá em **SQL Editor → New query**.
3. Cole **todo** o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e
   clique em **Run**.

Isso cria as tabelas, índices, políticas de RLS e popula dados de exemplo:

| Tabela                 | Conteúdo                                            |
| ---------------------- | --------------------------------------------------- |
| `patients`             | Pacientes da clínica                                |
| `appointments`         | Consultas (status, tipo, convênio, valor, anotação) |
| `appointment_history`  | Histórico de ações de cada consulta                 |

O script é **re-executável** — rodar de novo recria as políticas e repopula os
dados de exemplo.

## 3. Criar um usuário de acesso

A autenticação é por e-mail/senha do Supabase Auth. Crie o primeiro usuário:

1. No painel, vá em **Authentication → Users → Add user**.
2. Informe um e-mail e uma senha (mínimo de 6 caracteres).
3. **Marque “Auto Confirm User”** (evita a etapa de confirmação por e-mail).
4. Clique em **Create user**.

Use esse e-mail e senha na tela de login do MedSchedule.

## 4. Rodar o projeto

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`, faça login e o sistema abrirá no Calendário.

## Como a integração funciona

- `app/src/lib/supabase.ts` — cliente Supabase do navegador.
- `app/src/lib/store.tsx` — store global (`useApp()`): sessão, dados e operações.
  A escrita é **otimista** (a tela atualiza na hora) e sincroniza com o
  Supabase em segundo plano, mantendo o fluxo sem reload.
- `app/src/lib/mappers.ts` — conversão entre as colunas do banco (inglês) e os
  modelos do app (português).
- Se o schema ainda não tiver sido criado, o app exibe um aviso no topo com a
  opção **Tentar novamente**.

### Segurança (RLS)

As três tabelas têm Row Level Security ativado, com política de acesso total
para usuários **autenticados** — adequado a uma clínica única (MVP). Para
multi-clínica, adicione uma coluna `owner_id` e restrinja as políticas a
`auth.uid()`.
