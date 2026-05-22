Desafio MedSchedule
Contexto do Projeto
O MedSchedule é um sistema de agenda médica voltado para clínicas pequenas,
consultórios e profissionais da saúde.
Protótipo no Google stich
https://stitch.withgoogle.com/projects/3348431107688966617?pli=1
O objetivo do sistema é substituir processos manuais feitos em:
papel,
planilhas,
agendas físicas.
O sistema deve centralizar:
agendamentos,
gestão de pacientes,
acompanhamento de consultas,
histórico de atendimentos,
controle operacional da agenda.
O foco principal do MVP é:
organização da rotina clínica,
rapidez operacional,
experiência moderna,
visual SaaS premium,
fluxo simples e intuitivo.
Objetivo do Sistema
Desafio MedSchedule 1
Permitir que usuários da clínica:
realizem login no sistema,
visualizem agenda e calendário,
criem consultas,
acompanhem atendimentos,
gerenciem pacientes,
organizem o fluxo diário da clínica.
O sistema deve:
parecer moderno,
ser extremamente rápido,
possuir ótima experiência de uso,
funcionar sem reload de página,
priorizar desktop,
ter visual clean e profissional.
Escopo do MVP
Incluído
Login e autenticação
Dashboard principal
Calendário mensal
Agenda diária
Criação de agendamento
Edição de consulta
Cancelamento
Cadastro de pacientes
Desafio MedSchedule 2
Histórico de consulta
Observações clínicas
Controle de status
Tela 404
Responsividade desktop/tablet
Estrutura Geral do Sistema
O sistema será composto pelas seguintes telas:
1. Login
2. Dashboard principal
3. Calendário mensal
4. Agenda diária
5. Novo agendamento
6. Cadastro de paciente
7. Detalhe da consulta
8. Edição da consulta
9. Cancelamento
10. Observações clínicas
11. Tela 404
Regras Gerais de Negócio
Funcionamento da clínica
Atendimento das 07:00 às 19:00
Agendamentos em slots de 30 minutos
Desafio MedSchedule 3
Fluxo de status
agendado
↓
confirmado
↓
aguardando
↓
em atendimento
↓
realizado
Fluxo alternativo:
agendado → cancelado
confirmado → cancelado
Estados finais:
realizado
cancelado
Regras gerais
Não permitir dois agendamentos no mesmo horário
Horários ocupados devem aparecer indisponíveis
Horários passados não podem ser utilizados
Consultas canceladas permanecem visíveis
Consultas realizadas permanecem no histórico
Consultas finalizadas não podem ser alteradas
TELAS DO SISTEMA
Desafio MedSchedule 4
1. Tela de Login
Objetivo
Permitir autenticação no sistema.
Componentes
Logo MedSchedule
Campo e-mail
Campo senha
Botão entrar
Link “Esqueci minha senha”
Background moderno
Card centralizado
2. Dashboard Principal
Objetivo
Servir como tela inicial operacional do sistema.
Componentes
Sidebar
Dashboard
Calendário
Agenda
Pacientes
Consultas
Desafio MedSchedule 5
Histórico
Configurações
Área principal
calendário mensal
resumo do dia
quantidade de consultas
próximos atendimentos
indicadores rápidos
Painel lateral
próximas consultas
status do dia
resumo operacional
3. Tela de Calendário
Objetivo
Visualização geral dos agendamentos.
Componentes
Calendário mensal
navegação entre meses
botão hoje
dias com indicadores de consultas
destaque para dia atual
Desafio MedSchedule 6
destaque para dia selecionado
Agenda do dia selecionado
Agrupamento:
manhã
tarde
noite
Cards de consulta
Cada card deve exibir:
horário
paciente
tipo
convênio
status
Ações
abrir detalhe da consulta
criar novo agendamento
navegar entre datas
4. Tela de Agenda Diária
Objetivo
Exibir agenda operacional do dia.
Componentes
Desafio MedSchedule 7
Cabeçalho
data atual
seletor de data
botão anterior
botão próximo
botão novo agendamento
Sessões
manhã
tarde
noite
Cards
horário
paciente
tipo
convênio
status
Estados visuais
normal
cancelado
realizado
em atendimento
vencido
Desafio MedSchedule 8
5. Modal de Novo Agendamento
Objetivo
Criar nova consulta.
Campos
paciente
data
horário
tipo de consulta
convênio
valor da consulta
observações
Comportamento
abertura rápida
salvar sem reload
feedback visual de sucesso
atualização automática da agenda
6. Cadastro de Paciente
Objetivo
Cadastrar novo paciente no sistema.
Campos
Desafio MedSchedule 9
nome completo
CPF
telefone
data de nascimento
e-mail
observações
Comportamento
cadastro rápido
integração com fluxo de agendamento
atualização imediata
7. Tela de Detalhe da Consulta
Objetivo
Exibir todas as informações do atendimento.
Informações
paciente
data
horário
tipo
convênio
valor
status
observações
Desafio MedSchedule 10
histórico da consulta
Histórico
Cada alteração deve mostrar:
ação realizada
data
horário
Ações
editar
cancelar
avançar status
marcar como realizado
8. Modal de Edição
Objetivo
Editar consulta existente.
Campos
paciente
data
horário
tipo
convênio
valor
Desafio MedSchedule 11
observações
Comportamento
atualização sem reload
feedback visual
sincronização automática da agenda
9. Modal de Cancelamento
Objetivo
Cancelar consulta.
Componentes
mensagem de confirmação
motivo do cancelamento
botão cancelar consulta
botão voltar
Resultado
status alterado para cancelado
atualização no histórico
10. Observações Clínicas
Objetivo
Registrar observações pós-consulta.
Desafio MedSchedule 12
Componentes
editor de texto
histórico de anotações
área de observação clínica
Visual
estilo documento moderno
confortável para leitura
minimalista
11. Tela 404
Objetivo
Tratar páginas inexistentes.
Componentes
mensagem amigável
ilustração moderna
botão voltar para dashboard
Stack Sugerida
Frontend
React
Next.js
TailwindCSS
Desafio MedSchedule 13
Backend
Sua escolha
Desafio MedSchedule 14