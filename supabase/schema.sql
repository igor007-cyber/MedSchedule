-- ===================================================================
-- MedSchedule — Schema do banco de dados (Supabase / PostgreSQL)
-- ===================================================================
-- COMO USAR:
--   1. Abra o painel do Supabase do projeto.
--   2. Vá em "SQL Editor" → "New query".
--   3. Cole TODO este arquivo e clique em "Run".
-- O script é re-executável: recria as políticas e repopula os dados de
-- exemplo a cada execução.
-- ===================================================================

create extension if not exists pgcrypto;

-- -------------------------------------------------------------------
-- Tabelas
-- -------------------------------------------------------------------
create table if not exists public.patients (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  cpf         text,
  phone       text,
  birth_date  date,
  email       text,
  notes       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.appointments (
  id            uuid primary key default gen_random_uuid(),
  patient_id    uuid not null references public.patients(id) on delete cascade,
  date          date not null,
  time          time not null,
  duration_min  integer not null default 30,
  type          text not null,
  insurance     text not null,
  price         numeric not null default 0,
  status        text not null default 'agendado'
                check (status in ('agendado','confirmado','aguardando',
                                  'em_atendimento','realizado','cancelado')),
  notes         text,
  clinical_notes text,
  cancel_reason text,
  created_at    timestamptz not null default now()
);

create table if not exists public.appointment_history (
  id              uuid primary key default gen_random_uuid(),
  appointment_id  uuid not null references public.appointments(id) on delete cascade,
  action          text not null,
  created_at      timestamptz not null default now()
);

create index if not exists idx_appointments_date    on public.appointments(date);
create index if not exists idx_appointments_patient on public.appointments(patient_id);
create index if not exists idx_history_appointment  on public.appointment_history(appointment_id);

-- -------------------------------------------------------------------
-- Row Level Security — acesso liberado para usuários autenticados
-- -------------------------------------------------------------------
alter table public.patients            enable row level security;
alter table public.appointments        enable row level security;
alter table public.appointment_history enable row level security;

drop policy if exists "patients_rw" on public.patients;
create policy "patients_rw" on public.patients
  for all to authenticated using (true) with check (true);

drop policy if exists "appointments_rw" on public.appointments;
create policy "appointments_rw" on public.appointments
  for all to authenticated using (true) with check (true);

drop policy if exists "history_rw" on public.appointment_history;
create policy "history_rw" on public.appointment_history
  for all to authenticated using (true) with check (true);

-- ===================================================================
-- Dados de exemplo (re-executável)
-- ===================================================================
delete from public.appointment_history;
delete from public.appointments;
delete from public.patients;

insert into public.patients (id, full_name, cpf, phone, birth_date, email, notes) values
  ('a0000000-0000-0000-0000-000000000001','Mariana Costa','327.884.512-09','(11) 98765-4321','1996-04-12','mariana.costa@email.com','Paciente relatou cefaleia tensional recorrente.'),
  ('a0000000-0000-0000-0000-000000000002','Carlos Eduardo Silva','118.495.207-33','(11) 99214-7785','1981-09-03','carlos.silva@email.com',null),
  ('a0000000-0000-0000-0000-000000000003','Roberto Alves','904.117.860-25','(21) 98123-4490','1973-01-22','roberto.alves@email.com','Hipertenso — acompanhamento trimestral.'),
  ('a0000000-0000-0000-0000-000000000004','Ana Paula Gomes','550.328.741-18','(11) 99680-2231','1990-11-30','ana.gomes@email.com',null),
  ('a0000000-0000-0000-0000-000000000005','Fernanda Lima','271.940.553-67','(11) 98044-7712','1988-06-17','fernanda.lima@email.com',null),
  ('a0000000-0000-0000-0000-000000000006','João Pedro Santos','688.205.119-44','(11) 99517-3308','2001-02-08','joao.santos@email.com',null),
  ('a0000000-0000-0000-0000-000000000007','Beatriz Oliveira','412.776.038-90','(31) 98711-2265','1995-07-25','beatriz.oliveira@email.com',null),
  ('a0000000-0000-0000-0000-000000000008','Lucas Ferreira','859.341.620-52','(11) 98330-9904','1979-12-11','lucas.ferreira@email.com','Solicitou exames laboratoriais de rotina.'),
  ('a0000000-0000-0000-0000-000000000009','Camila Rocha','133.609.482-71','(11) 99462-5510','1999-03-19','camila.rocha@email.com',null),
  ('a0000000-0000-0000-0000-00000000000a','Ana Paula Silva','744.158.203-86','(11) 98876-1043','1986-08-05','ana.silva@email.com',null),
  ('a0000000-0000-0000-0000-00000000000b','Carlos Eduardo Mendes','201.483.776-39','(11) 99031-7766','1968-10-28','carlos.mendes@email.com',null),
  ('a0000000-0000-0000-0000-00000000000c','Alice Souza','367.902.514-08','(11) 98255-6601','2004-05-14','alice.souza@email.com',null);

insert into public.appointments
  (patient_id, date, time, duration_min, type, insurance, price, status, notes, clinical_notes, cancel_reason)
values
  -- Hoje
  ('a0000000-0000-0000-0000-000000000002', current_date,     '08:00', 30, 'Primeira Consulta',   'Unimed',         0,   'realizado',     null, 'Primeira avaliação. Paciente sem queixas relevantes. Solicitados exames de rotina.', null),
  ('a0000000-0000-0000-0000-00000000000a', current_date,     '09:00', 30, 'Retorno',             'Particular',     250, 'realizado',     null, 'Retorno de exames. Resultados dentro da normalidade.', null),
  ('a0000000-0000-0000-0000-000000000001', current_date,     '09:30', 45, 'Retorno',             'Particular',     250, 'em_atendimento','Paciente relatou dores leves de cabeça na última semana.', 'Quadro de cefaleia tensional esporádica relacionada ao estresse. PA 120/80.', null),
  ('a0000000-0000-0000-0000-000000000003', current_date,     '11:00', 30, 'Consulta de Rotina',  'Bradesco Saúde', 0,   'confirmado',    null, null, null),
  ('a0000000-0000-0000-0000-000000000004', current_date,     '14:00', 60, 'Procedimento Clínico','SulAmérica',     0,   'confirmado',    null, null, null),
  ('a0000000-0000-0000-0000-000000000008', current_date,     '15:00', 30, 'Acompanhamento',      'Amil',           0,   'confirmado',    null, null, null),
  ('a0000000-0000-0000-0000-000000000007', current_date,     '16:30', 45, 'Avaliação',           'Amil',           0,   'aguardando',    null, null, null),
  ('a0000000-0000-0000-0000-000000000009', current_date,     '18:00', 60, 'Procedimento Clínico','Particular',     480, 'agendado',      null, null, null),
  -- Próximos dias
  ('a0000000-0000-0000-0000-000000000005', current_date + 1, '10:00', 30, 'Retorno',             'Particular',     250, 'confirmado',    null, null, null),
  ('a0000000-0000-0000-0000-000000000006', current_date + 1, '11:30', 30, 'Primeira Consulta',   'Unimed',         0,   'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-00000000000b', current_date + 1, '15:30', 45, 'Avaliação',           'Bradesco Saúde', 0,   'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-00000000000c', current_date + 2, '08:30', 30, 'Consulta de Rotina',  'Particular',     220, 'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-000000000003', current_date + 2, '14:00', 30, 'Acompanhamento',      'Bradesco Saúde', 0,   'confirmado',    null, null, null),
  ('a0000000-0000-0000-0000-000000000007', current_date + 3, '09:00', 60, 'Procedimento Clínico','Amil',           0,   'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-000000000002', current_date + 3, '16:00', 30, 'Retorno',             'Unimed',         0,   'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-000000000009', current_date + 5, '10:30', 45, 'Avaliação',           'Particular',     300, 'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-000000000004', current_date + 6, '13:30', 30, 'Retorno',             'SulAmérica',     0,   'agendado',      null, null, null),
  ('a0000000-0000-0000-0000-000000000008', current_date + 9, '11:00', 30, 'Consulta de Rotina',  'Amil',           0,   'agendado',      null, null, null),
  -- Dias anteriores
  ('a0000000-0000-0000-0000-000000000001', current_date - 2, '09:30', 45, 'Primeira Consulta',   'Particular',     250, 'realizado',     null, 'Primeira consulta. Anamnese completa realizada.', null),
  ('a0000000-0000-0000-0000-000000000005', current_date - 3, '14:30', 30, 'Retorno',             'Particular',     250, 'realizado',     null, 'Evolução favorável. Mantida conduta.', null),
  ('a0000000-0000-0000-0000-000000000006', current_date - 3, '15:00', 30, 'Avaliação',           'Unimed',         0,   'cancelado',     null, null, 'Paciente solicitou remarcação por motivos pessoais.'),
  ('a0000000-0000-0000-0000-000000000003', current_date - 5, '08:00', 30, 'Acompanhamento',      'Bradesco Saúde', 0,   'realizado',     null, 'Pressão arterial controlada. Próximo retorno em 90 dias.', null),
  ('a0000000-0000-0000-0000-00000000000b', current_date - 8, '10:00', 60, 'Procedimento Clínico','Particular',     520, 'realizado',     null, 'Procedimento realizado sem intercorrências.', null),
  ('a0000000-0000-0000-0000-00000000000a', current_date - 1, '16:00', 30, 'Retorno',             'Particular',     250, 'cancelado',     null, null, 'Conflito de agenda do profissional.');

-- Histórico gerado a partir do estado de cada consulta
insert into public.appointment_history (appointment_id, action, created_at)
  select id, 'Consulta agendada', created_at from public.appointments;

insert into public.appointment_history (appointment_id, action, created_at)
  select id, 'Consulta confirmada', created_at + interval '1 hour'
  from public.appointments
  where status in ('confirmado','aguardando','em_atendimento','realizado');

insert into public.appointment_history (appointment_id, action, created_at)
  select id, 'Marcada como realizada', (date + time)::timestamptz + interval '40 minutes'
  from public.appointments where status = 'realizado';

insert into public.appointment_history (appointment_id, action, created_at)
  select id, 'Consulta cancelada — ' || coalesce(cancel_reason, ''),
         created_at + interval '1 day'
  from public.appointments where status = 'cancelado';

-- ===================================================================
-- Pronto. Crie um usuário em "Authentication → Users → Add user"
-- (marque "Auto Confirm User") para conseguir entrar no sistema.
-- ===================================================================
