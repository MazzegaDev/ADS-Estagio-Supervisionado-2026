USE sage_der;

-- =========================================================
-- USUÁRIOS
-- =========================================================

INSERT INTO usuario (email, senha, perfil)
VALUES
('admin@sage.com', '123456', 'ADM'),
('atendimento@sage.com', '123456', 'ADM'),
('clinica@sage.com', '123456', 'ADM');


-- =========================================================
-- PACIENTES
-- =========================================================

INSERT INTO paciente
(nome, cpf, dataNascimento, telefone, observacoes)
VALUES
('Ana Beatriz Souza', '111.111.111-11', '1995-03-15', '(18) 99999-1001', 'Paciente sem observações'),
('Mariana Oliveira', '222.222.222-22', '1990-07-22', '(18) 99999-1002', 'Pele sensível'),
('Juliana Martins', '333.333.333-33', '1988-11-08', '(18) 99999-1003', 'Alergia a determinados cosméticos'),
('Camila Ferreira', '444.444.444-44', '1997-05-30', '(18) 99999-1004', 'Paciente frequente'),
('Beatriz Almeida', '555.555.555-55', '1993-09-12', '(18) 99999-1005', 'Sem observações');


-- =========================================================
-- SERVIÇOS
-- =========================================================

INSERT INTO servico
(nome, duracao, valor)
VALUES
('Limpeza de Pele', '01:00:00', 150.00),
('Peeling Facial', '01:00:00', 200.00),
('Tratamento para Acne', '01:30:00', 250.00),
('Hidratação Facial', '00:45:00', 120.00),
('Microagulhamento', '01:30:00', 350.00),
('Tratamento de Manchas', '01:00:00', 280.00),
('Drenagem Facial', '00:40:00', 100.00);


-- =========================================================
-- INSUMOS
-- =========================================================

INSERT INTO Insumos
(nome, quantidade)
VALUES
('Luvas descartáveis', 100),
('Algodão', 500),
('Gaze', 300),
('Máscara facial', 50),
('Ácido glicólico', 20),
('Ácido salicílico', 20),
('Sérum hidratante', 30),
('Protetor solar', 40),
('Agulha para microagulhamento', 100),
('Anestésico tópico', 15);


-- =========================================================
-- MEDICAMENTOS
-- =========================================================

INSERT INTO Medicamentos
(nome, principioAtivo, tipo, modoDeConsumo, unidadeDeMedida)
VALUES
('Dipirona', 'Dipirona Sódica', 'Interno', 'Comprimido', '500mg'),
('Paracetamol', 'Paracetamol', 'Interno', 'Comprimido', '500mg'),
('Ibuprofeno', 'Ibuprofeno', 'Interno', 'Comprimido', '600mg'),
('Pomada Cicatrizante', 'Dexpantenol', 'Externo', 'Pomada', '40mg/g'),
('Creme Hidratante', 'Ureia', 'Externo', 'Creme', '10%'),
('Solução Antisséptica', 'Clorexidina', 'Externo', 'Gotas', '2%');


-- =========================================================
-- PROFISSIONAIS
-- =========================================================

INSERT INTO profissional
(nome, cpf, telefone, especialidade, id_usuario)
VALUES
('Dra. Fernanda Costa', '666.666.666-66', '(18) 99999-2001', 'Estética Facial', 1),
('Dra. Paula Mendes', '777.777.777-77', '(18) 99999-2002', 'Estética Corporal', 2);


-- =========================================================
-- ANAMNESES
-- =========================================================

INSERT INTO anamnese
(
    data,
    queixaPrincipal,
    tempoProblema,
    statusProblema,
    historicoCrises,
    doencasAtuais,
    problemasEndocrinos,
    medicamentosEmUso,
    alergias,
    historicoFamiliar,
    observacoes,
    id_paciente
)
VALUES
(
    '2026-08-01',
    'Acne facial',
    '2025-01-01',
    'Ativo',
    'Crises recorrentes',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Histórico familiar de acne',
    'Sem observações adicionais',
    1
),
(
    '2026-08-02',
    'Manchas faciais',
    '2024-06-01',
    'Ativo',
    'Manchas aumentam no verão',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Sensibilidade a alguns cosméticos',
    'Nenhum',
    'Necessita proteção solar',
    2
),
(
    '2026-08-03',
    'Ressecamento da pele',
    '2025-05-01',
    'Ativo',
    'Ressecamento frequente',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Nenhum',
    'Pele sensível',
    3
),
(
    '2026-08-04',
    'Linhas de expressão',
    '2023-01-01',
    'Ativo',
    'Sem crises',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Histórico familiar comum',
    'Paciente deseja tratamento preventivo',
    4
);


-- =========================================================
-- SERVIÇO x INSUMO
-- =========================================================

INSERT INTO ServicoInsumo
(unidades, id_servico, id_insumo)
VALUES
(2, 1, 1),
(5, 1, 2),
(2, 1, 3),
(1, 1, 4),

(2, 2, 1),
(3, 2, 2),
(1, 2, 5),

(2, 3, 1),
(3, 3, 6),

(2, 4, 1),
(2, 4, 7),

(2, 5, 1),
(1, 5, 9),
(1, 5, 10),

(2, 6, 1),
(1, 6, 5),
(1, 6, 8),

(1, 7, 1),
(2, 7, 7);


-- =========================================================
-- AGENDAMENTOS
-- =========================================================

INSERT INTO agendamento
(data, status, observacao, id_profissional)
VALUES
('2026-09-01', 'Concluído', 'Primeira consulta', 1),
('2026-09-03', 'Concluído', 'Avaliação facial', 1),
('2026-09-05', 'Agendado', 'Retorno', 2),
('2026-09-08', 'Agendado', 'Sessão de tratamento', 1),
('2026-09-10', 'Agendado', 'Sessão de tratamento', 2),
('2026-09-12', 'Cancelado', 'Paciente solicitou cancelamento', 1),
('2026-09-15', 'Agendado', 'Nova avaliação', 1),
('2026-09-18', 'Agendado', 'Sessão de tratamento', 2);


-- =========================================================
-- TRATAMENTOS
-- =========================================================

INSERT INTO Tratamento
(nome, quantidadeSessoes, valorTotal, id_paciente)
VALUES
('Limpeza de Pele Profunda', 3, 450.00, 1),
('Tratamento para Acne', 6, 1200.00, 2),
('Hidratação Facial', 4, 480.00, 3),
('Tratamento de Manchas', 8, 1800.00, 4);


-- =========================================================
-- AGENDAMENTO x SERVIÇO
-- =========================================================

INSERT INTO agendamento_servico
(id_agendamento, id_servico)
VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 1),
(5, 4),
(6, 5),
(7, 6),
(8, 7);


-- =========================================================
-- TRATAMENTO x SERVIÇO
-- =========================================================

INSERT INTO tratamento_servico
(id_tratamento, id_servico)
VALUES
-- Limpeza de Pele Profunda
(1, 1),

-- Tratamento para Acne
(2, 2),
(2, 3),

-- Hidratação Facial
(3, 4),

-- Tratamento de Manchas
(4, 5),
(4, 6);


-- =========================================================
-- AVALIAÇÕES
-- =========================================================

INSERT INTO avaliacao
(dataAvaliacao, queixa, resultado, id_agendamento)
VALUES
(
    '2026-09-01',
    'Acne facial',
    'Presença de acne inflamatória leve.',
    1
),
(
    '2026-09-03',
    'Manchas faciais',
    'Hiperpigmentação superficial.',
    2
),
(
    '2026-09-15',
    'Ressecamento',
    'Pele desidratada e sensível.',
    7
);


-- =========================================================
-- ATENDIMENTOS
-- =========================================================

INSERT INTO atendimento
(data, horarioInicio, horarioFim, observacoes, tipo, id_agendamento, id_tratamento)
VALUES
(
    '2026-09-01',
    '2026-09-01',
    '2026-09-01',
    'Procedimento realizado normalmente.',
    'Procedimento',
    1,
    1
),
(
    '2026-09-03',
    '2026-09-03',
    '2026-09-03',
    'Paciente apresentou boa resposta.',
    'Avaliação',
    2,
    2
);


-- =========================================================
-- PROGRESSÕES
-- =========================================================

INSERT INTO progressao
(data, descricao, id_paciente, id_atendimento)
VALUES
(
    '2026-09-01',
    'Pele apresentou melhora após procedimento.',
    1,
    1
),
(
    '2026-09-03',
    'Redução da oleosidade observada.',
    2,
    2
);


-- =========================================================
-- FOTOS
-- =========================================================

INSERT INTO foto
(caminho, descricao, tipo, id_progressao)
VALUES
(
    '/uploads/pacientes/1/antes.jpg',
    'Foto antes do procedimento',
    'Antes',
    1
),
(
    '/uploads/pacientes/1/depois.jpg',
    'Foto após o procedimento',
    'Depois',
    1
),
(
    '/uploads/pacientes/2/antes.jpg',
    'Foto inicial',
    'Antes',
    2
),
(
    '/uploads/pacientes/2/depois.jpg',
    'Foto após tratamento',
    'Depois',
    2
);


-- =========================================================
-- RECEITAS FINANCEIRAS
-- =========================================================

INSERT INTO Receita_financeira
(data, valor, pagamento, id_atendimento)
VALUES
('2026-09-01', 150.00, 'PIX', 1),
('2026-09-03', 200.00, 'Cartão de Crédito', 2);


-- =========================================================
-- RECEITAS MÉDICAS
-- =========================================================

INSERT INTO Receita_Medica
(data, id_paciente, id_atendimento)
VALUES
('2026-09-01', 1, 1),
('2026-09-03', 2, 2);


-- =========================================================
-- ITENS DAS RECEITAS
-- =========================================================

INSERT INTO ItensReceita
(dosagem, observacao, id_receita_medica, id_medicamento)
VALUES
(500.00, 'Tomar após as refeições.', 1, 1),
(500.00, 'Tomar em caso de dor.', 1, 2),
(600.00, 'Tomar conforme orientação profissional.', 2, 3),
(40.00, 'Aplicar sobre a região indicada.', 2, 4),
(10.00, 'Aplicar uma vez ao dia.', 2, 5);


-- =========================================================
-- LOGS
-- =========================================================

INSERT INTO log
(id_usuario, acao, modulo, registro_id, descricao)
VALUES
(1, 'CREATE', 'Paciente', 1, 'Paciente cadastrado'),
(1, 'CREATE', 'Paciente', 2, 'Paciente cadastrado'),
(1, 'CREATE', 'Anamnese', 1, 'Anamnese cadastrada'),
(1, 'CREATE', 'Agendamento', 1, 'Agendamento criado'),
(1, 'CREATE', 'Tratamento', 1, 'Tratamento criado'),
(1, 'CREATE', 'Avaliacao', 1, 'Avaliação cadastrada'),
(1, 'CREATE', 'Atendimento', 1, 'Atendimento registrado'),
(1, 'CREATE', 'Progressao', 1, 'Progressão registrada'),
(1, 'CREATE', 'Foto', 1, 'Foto adicionada'),
(1, 'CREATE', 'Receita Financeira', 1, 'Receita financeira registrada'),
(1, 'CREATE', 'Receita Medica', 1, 'Receita médica criada'),
(1, 'CREATE', 'Itens Receita', 1, 'Item de receita adicionado'),
(2, 'CREATE', 'Servico', 1, 'Serviço cadastrado'),
(2, 'CREATE', 'Insumo', 1, 'Insumo cadastrado'),
(2, 'CREATE', 'Medicamento', 1, 'Medicamento cadastrado'),
(2, 'CREATE', 'Profissional', 1, 'Profissional cadastrado');