USE sage_der;

-- =========================================================
-- 1. USUÁRIOS
-- =========================================================

INSERT INTO usuario (email, senha, perfil) VALUES
('admin@sageder.com', '123456', 'ADMIN'),
('recepcao@sageder.com', '123456', 'RECEPCAO'),
('profissional@sageder.com', '123456', 'PROFISSIONAL');


-- =========================================================
-- 2. PACIENTES
-- =========================================================

INSERT INTO paciente (nome, cpf, dataNascimento, telefone, observacoes) VALUES
('Ana Carolina Souza', '123.456.789-01', '1995-04-12', '(18) 99999-1111', 'Paciente com histórico de sensibilidade na pele.'),
('Beatriz Oliveira Santos', '234.567.890-12', '1988-09-25', '(18) 98888-2222', 'Prefere atendimentos no período da tarde.'),
('Camila Rodrigues Lima', '345.678.901-23', '2001-02-18', '(18) 97777-3333', 'Sem observações.'),
('Fernanda Alves Costa', '456.789.012-34', '1992-11-03', '(18) 96666-4444', 'Possui alergia a determinado cosmético.'),
('Juliana Martins Silva', '567.890.123-45', '1985-07-20', '(18) 95555-5555', 'Paciente recorrente.');


-- =========================================================
-- 3. SERVIÇOS
-- =========================================================

INSERT INTO servico (nome, duracao, valor) VALUES
('Limpeza de Pele', '01:00:00', 120.00),
('Drenagem Linfática', '01:00:00', 100.00),
('Massagem Relaxante', '01:00:00', 90.00),
('Peeling Facial', '01:30:00', 180.00),
('Microagulhamento', '01:30:00', 250.00),
('Design de Sobrancelhas', '00:30:00', 50.00);


-- =========================================================
-- 4. INSUMOS
-- =========================================================

INSERT INTO Insumos (nome, quantidade) VALUES
('Ácido Hialurônico', 20),
('Máscara Facial', 15),
('Gel de Limpeza', 30),
('Protetor Solar', 25),
('Luvas Descartáveis', 100),
('Gaze', 200),
('Soro Fisiológico', 50),
('Álcool 70%', 40);


-- =========================================================
-- 5. MEDICAMENTOS
-- =========================================================

INSERT INTO Medicamentos 
(nome, principioAtivo, modoDeUso, tipo) VALUES
('Dipirona', 'Dipirona Sódica', 'Tomar conforme orientação médica', 'Interno'),
('Ibuprofeno', 'Ibuprofeno', 'Tomar conforme orientação médica', 'Interno'),
('Pomada Cicatrizante', 'Dexpantenol', 'Aplicar sobre a região indicada', 'Externo'),
('Creme Hidratante', 'Ácido Hialurônico', 'Aplicar duas vezes ao dia', 'Externo'),
('Protetor Solar FPS 60', 'Filtros Solares', 'Aplicar a cada 3 horas', 'Externo');


-- =========================================================
-- 6. PROFISSIONAIS
-- =========================================================

INSERT INTO profissional 
(nome, cpf, telefone, especialidade, id_usuario) VALUES
('Mariana Ferreira', '111.222.333-44', '(18) 99911-1111', 'Estética', 1),
('Patrícia Mendes', '222.333.444-55', '(18) 99922-2222', 'Fisioterapia', 3);


-- =========================================================
-- 7. ANAMNESES
-- =========================================================

INSERT INTO anamnese (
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
) VALUES
(
    '2026-09-01',
    'Acne e oleosidade facial',
    '2025-03-10',
    'ESTAVEL',
    'Crises ocasionais',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Histórico familiar de acne',
    'Paciente relata aumento da oleosidade no verão',
    1
),
(
    '2026-09-02',
    'Inchaço nas pernas',
    '2026-01-15',
    'AUMENTANDO',
    'Frequentes',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Nenhum',
    'Relata piora após longos períodos em pé',
    2
),
(
    '2026-09-03',
    'Manchas faciais',
    '2025-08-20',
    'DIMINUINDO',
    'Poucas',
    'Nenhuma',
    'Nenhum',
    'Nenhum',
    'Nenhuma',
    'Histórico familiar de melasma',
    'Utiliza protetor solar diariamente',
    3
);


-- =========================================================
-- 8. SERVIÇO x INSUMO
-- =========================================================

INSERT INTO ServicoInsumo (unidades, id_servico, id_insumo) VALUES
(2, 1, 3), -- Limpeza de Pele -> Gel de Limpeza
(1, 1, 2), -- Limpeza de Pele -> Máscara Facial
(2, 1, 5), -- Limpeza de Pele -> Luvas
(1, 1, 6), -- Limpeza de Pele -> Gaze
(1, 1, 7), -- Limpeza de Pele -> Soro

(2, 2, 5), -- Drenagem -> Luvas
(1, 2, 6), -- Drenagem -> Gaze

(2, 4, 5), -- Peeling -> Luvas
(1, 4, 6), -- Peeling -> Gaze
(1, 4, 7), -- Peeling -> Soro

(2, 5, 5), -- Microagulhamento -> Luvas
(2, 5, 6), -- Microagulhamento -> Gaze
(1, 5, 7); -- Microagulhamento -> Soro


-- =========================================================
-- 9. AGENDAMENTOS
-- =========================================================

INSERT INTO agendamento 
(data, status, observacao, id_profissional) VALUES
('2026-09-15', 'AGENDADO', 'Primeira sessão de limpeza de pele.', 1),
('2026-09-16', 'AGENDADO', 'Paciente solicitou atendimento à tarde.', 1),
('2026-09-10', 'CONCLUIDO', 'Atendimento realizado normalmente.', 1),
('2026-09-11', 'CONCLUIDO', 'Paciente compareceu normalmente.', 2),
('2026-09-12', 'CANCELADO', 'Paciente solicitou cancelamento.', 1),
('2026-09-17', 'AGENDADO', 'Retorno para acompanhamento.', 1);


-- =========================================================
-- 10. AGENDAMENTO x SERVIÇO
-- =========================================================

INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES
(1, 1), -- Limpeza de Pele
(2, 2), -- Drenagem
(3, 4), -- Peeling
(4, 3), -- Massagem
(5, 6), -- Sobrancelha
(6, 5); -- Microagulhamento


-- =========================================================
-- 11. TRATAMENTOS
-- =========================================================

INSERT INTO Tratamento 
(nome, data, resultado, quantidadeSessoes, id_paciente, id_servico) VALUES
(
    'Tratamento Facial',
    '2026-09-10',
    'Pele apresentou melhora na textura.',
    3,
    1,
    1
),
(
    'Tratamento para Retenção de Líquidos',
    '2026-09-11',
    'Redução do inchaço após primeira sessão.',
    5,
    2,
    2
),
(
    'Tratamento para Manchas',
    '2026-09-12',
    'Redução gradual das manchas.',
    4,
    3,
    4
);


-- =========================================================
-- 12. TRATAMENTO x SERVIÇO
-- =========================================================

INSERT INTO tratamento_servico 
(id_tratamento, id_servico, valorFinal) VALUES
(1, 1, 120.00),
(2, 2, 100.00),
(3, 4, 180.00);


-- =========================================================
-- 13. AVALIAÇÕES
-- =========================================================

INSERT INTO avaliacao 
(dataAvaliacao, queixa, resultado, id_agendamento) VALUES
(
    '2026-09-10',
    'Manchas e textura irregular da pele.',
    'Pele apresenta sinais de melhora após procedimento.',
    3
),
(
    '2026-09-11',
    'Inchaço nas pernas.',
    'Redução do edema após atendimento.',
    4
);


-- =========================================================
-- 14. ATENDIMENTOS
-- =========================================================

INSERT INTO atendimento (
    data,
    horarioInicio,
    horarioFim,
    observacoes,
    tipo,
    id_agendamento,
    id_tratamento
) VALUES
(
    '2026-09-10',
    '2026-09-10',
    '2026-09-10',
    'Paciente apresentou boa resposta ao procedimento.',
    'CONSULTA',
    3,
    1
),
(
    '2026-09-11',
    '2026-09-11',
    '2026-09-11',
    'Paciente relatou sensação de leveza após atendimento.',
    'CONSULTA',
    4,
    2
);


-- =========================================================
-- 15. PROGRESSÕES
-- =========================================================

INSERT INTO progressao 
(data, descricao, id_paciente, id_atendimento) VALUES
(
    '2026-09-10',
    'Redução da oleosidade e melhora da textura da pele.',
    1,
    1
),
(
    '2026-09-11',
    'Redução do inchaço nas pernas.',
    2,
    2
);


-- =========================================================
-- 16. FOTOS
-- =========================================================

INSERT INTO foto 
(caminho, descricao, tipo, id_progressao) VALUES
(
    '/uploads/pacientes/1/antes.jpg',
    'Foto antes do procedimento.',
    'ANTES',
    1
),
(
    '/uploads/pacientes/1/depois.jpg',
    'Foto após o procedimento.',
    'DEPOIS',
    1
),
(
    '/uploads/pacientes/2/antes.jpg',
    'Foto inicial.',
    'ANTES',
    2
),
(
    '/uploads/pacientes/2/depois.jpg',
    'Foto após atendimento.',
    'DEPOIS',
    2
);


-- =========================================================
-- 17. RECEITAS FINANCEIRAS
-- =========================================================

INSERT INTO Receita_financeira 
(data, valor, pagamento, id_atendimento) VALUES
('2026-09-10', 120.00, 'PIX', 1),
('2026-09-11', 100.00, 'CARTAO', 2);


-- =========================================================
-- 18. RECEITAS MÉDICAS
-- =========================================================

INSERT INTO Receita_Medica 
(data, id_paciente, id_atendimento) VALUES
('2026-09-10', 1, 1),
('2026-09-11', 2, 2);


-- =========================================================
-- 19. ITENS DAS RECEITAS
-- =========================================================

INSERT INTO ItensReceita 
(dosagem, id_receita_medica, id_medicamento) VALUES
(500.00, 1, 1),
(1.00, 1, 4),
(60.00, 1, 5),

(400.00, 2, 2),
(1.00, 2, 3);


-- =========================================================
-- 20. LOGS
-- =========================================================

INSERT INTO log 
(id_usuario, acao, modulo, registro_id, descricao) VALUES
(1, 'CRIAR', 'PACIENTE', 1, 'Paciente Ana Carolina Souza cadastrada.'),
(1, 'CRIAR', 'PACIENTE', 2, 'Paciente Beatriz Oliveira Santos cadastrada.'),
(1, 'CRIAR', 'AGENDAMENTO', 1, 'Agendamento criado para 15/09/2026.'),
(1, 'CRIAR', 'AGENDAMENTO', 2, 'Agendamento criado para 16/09/2026.'),
(1, 'CONCLUIR', 'ATENDIMENTO', 1, 'Atendimento do paciente Ana Carolina concluído.'),
(3, 'CONCLUIR', 'ATENDIMENTO', 2, 'Atendimento da paciente Beatriz concluído.'),
(1, 'CRIAR', 'RECEITA_MEDICA', 1, 'Receita médica criada para Ana Carolina.'),
(1, 'CRIAR', 'RECEITA_MEDICA', 2, 'Receita médica criada para Beatriz.');