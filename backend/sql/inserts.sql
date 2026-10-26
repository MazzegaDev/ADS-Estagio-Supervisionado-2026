USE sage_der;

-- =========================================
-- 1. USUÁRIOS
-- =========================================

INSERT INTO usuario (id, email, senha, perfil) VALUES
(1, 'admin@clinicasage.com.br', '$2b$10$hash_ficticio_admin', 'ADM'),
(2, 'mariana@clinicasage.com.br', '$2b$10$hash_ficticio_mariana', 'PROFISSIONAL'),
(3, 'camila@clinicasage.com.br', '$2b$10$hash_ficticio_camila', 'PROFISSIONAL');

-- =========================================
-- 2. PROFISSIONAIS
-- =========================================

INSERT INTO profissional
(id, nome, cpf, telefone, especialidade, id_usuario)
VALUES
(1, 'Mariana Costa Ferreira', '111.222.333-44',
 '(18) 99111-2233', 'Estética facial', 2),
(2, 'Camila Rodrigues Almeida', '222.333.444-55',
 '(18) 99222-3344', 'Estética corporal', 3);

-- =========================================
-- 3. PACIENTES
-- =========================================

INSERT INTO paciente
(id, nome, cpf, dataNascimento, telefone, observacoes)
VALUES
(1, 'Patrícia Almeida Santos', '123.456.789-01',
 '1992-04-15', '(18) 99811-2233',
 'Interesse em tratamento facial e hidratação da pele'),

(2, 'Fernanda Oliveira Lima', '234.567.890-12',
 '1987-09-22', '(18) 99822-3344',
 'Busca melhora na textura da pele'),

(3, 'Juliana Martins Ribeiro', '345.678.901-23',
 '1995-01-08', '(18) 99833-4455',
 'Interesse em limpeza de pele'),

(4, 'Amanda Souza Carvalho', '456.789.012-34',
 '1990-11-30', '(18) 99844-5566',
 'Interesse em tratamento corporal'),

(5, 'Beatriz Mendes Rocha', '567.890.123-45',
 '1985-06-12', '(18) 99855-6677',
 'Acompanhamento estético periódico'),

(6, 'Larissa Fernandes Costa', '678.901.234-56',
 '1998-03-27', '(18) 99866-7788',
 'Interesse em revitalização facial');

-- =========================================
-- 4. SERVIÇOS
-- =========================================

INSERT INTO servico (id, nome, duracao, valor) VALUES
(1, 'Limpeza de pele profunda', '01:00:00', 150.00),
(2, 'Hidratação facial', '00:45:00', 110.00),
(3, 'Peeling químico superficial', '00:50:00', 220.00),
(4, 'Massagem modeladora', '01:00:00', 130.00),
(5, 'Drenagem linfática', '00:50:00', 120.00),
(6, 'Microagulhamento facial', '01:15:00', 280.00),
(7, 'Avaliação estética facial', '00:30:00', 80.00),
(8, 'Revitalização facial', '00:45:00', 170.00);

-- =========================================
-- 5. INSUMOS
-- =========================================

INSERT INTO Insumos (id, nome, quantidade) VALUES
(1, 'Máscara facial hidratante', 30),
(2, 'Gel de limpeza facial', 20),
(3, 'Gaze estéril', 100),
(4, 'Luvas descartáveis', 200),
(5, 'Sérum facial', 15),
(6, 'Protetor solar facial', 25),
(7, 'Algodão', 100),
(8, 'Gel condutor', 10),
(9, 'Creme para massagem', 12),
(10, 'Solução antisséptica', 20);

-- =========================================
-- 6. MEDICAMENTOS / PRODUTOS CADASTRADOS
-- =========================================

INSERT INTO Medicamentos
(id, principioAtivo, tipo, modoDeConsumo, unidadeDeMedida)
VALUES
(1, 'Ácido hialurônico', 'Externo', 'Dermatológica', 'Aplicação'),
(2, 'Ácido glicólico', 'Externo', 'Dermatológica', 'Aplicação'),
(3, 'Dexpantenol', 'Externo', 'Dermatológica', 'Aplicação'),
(4, 'Vitamina C', 'Externo', 'Dermatológica', 'Gotas'),
(5, 'Clorexidina', 'Externo', 'Dermatológica', 'Aplicação'),
(6, 'Protetor solar FPS 50', 'Externo', 'Dermatológica', 'Aplicação'),
(7, 'Creme hidratante', 'Externo', 'Dermatológica', 'Aplicação');

-- =========================================
-- 7. SERVIÇOS E INSUMOS
-- =========================================

INSERT INTO ServicoInsumo
(id, unidades, id_servico, id_insumo)
VALUES
(1, 1, 1, 2),
(2, 2, 1, 3),
(3, 2, 1, 4),
(4, 1, 1, 6),
(5, 1, 2, 1),
(6, 1, 2, 5),
(7, 1, 2, 6),
(8, 2, 3, 3),
(9, 2, 3, 4),
(10, 1, 4, 9),
(11, 1, 5, 9),
(12, 2, 6, 3),
(13, 2, 6, 4),
(14, 1, 6, 5),
(15, 1, 8, 1),
(16, 1, 8, 5);

-- =========================================
-- 8. ANAMNESES
-- =========================================

INSERT INTO anamnese
(id, data, queixaPrincipal, tempoProblema, statusProblema,
 historicoCrises, doencasAtuais, problemasEndocrinos,
 medicamentosEmUso, alergias, historicoFamiliar,
 observacoes, id_paciente)
VALUES
(1, '2026-09-01',
 'Ressecamento e perda de viço facial',
 '2025-06-01', 'ESTAVEL',
 'Sem crises relatadas', 'Nenhuma informada',
 'Nenhum informado', 'Nenhum informado',
 'Nega alergias conhecidas', 'Sem histórico relevante informado',
 'Deseja melhorar a hidratação da pele', 1),

(2, '2026-09-02',
 'Textura irregular e manchas superficiais',
 '2024-01-01', 'AUMENTANDO',
 'Relata aumento gradual das manchas',
 'Nenhuma informada', 'Nenhum informado',
 'Nenhum informado', 'Nega alergias conhecidas',
 'Sem histórico relevante informado',
 'Avaliar sensibilidade cutânea antes dos procedimentos', 2),

(3, '2026-09-03',
 'Cravos e oleosidade na zona T',
 '2025-02-01', 'ESTAVEL',
 'Episódios ocasionais de acne',
 'Nenhuma informada', 'Nenhum informado',
 'Nenhum informado', 'Relata sensibilidade a fragrâncias',
 'Histórico familiar de acne',
 'Priorizar produtos adequados à pele sensível', 3),

(4, '2026-09-04',
 'Incômodo com retenção de líquidos',
 '2025-08-01', 'ESTAVEL',
 'Sem crises relatadas', 'Nenhuma informada',
 'Nenhum informado', 'Nenhum informado',
 'Nega alergias conhecidas', 'Sem histórico relevante informado',
 'Realizar avaliação antes de definir o protocolo', 4),

(5, '2026-09-05',
 'Ressecamento e aparência opaca da pele',
 '2025-01-01', 'DIMINUINDO',
 'Sem crises relatadas', 'Nenhuma informada',
 'Nenhum informado', 'Nenhum informado',
 'Nega alergias conhecidas', 'Sem histórico relevante informado',
 'Acompanhar resposta à rotina de cuidados', 5),

(6, '2026-09-06',
 'Perda de viço e irregularidade da textura facial',
 '2025-03-01', 'ESTAVEL',
 'Sem crises relatadas', 'Nenhuma informada',
 'Nenhum informado', 'Nenhum informado',
 'Nega alergias conhecidas', 'Sem histórico relevante informado',
 'Necessita avaliação profissional antes de procedimentos', 6);

-- =========================================
-- 9. TRATAMENTOS
-- Cadastrados antes dos agendamentos para viabilizar as chaves estrangeiras
-- =========================================

INSERT INTO Tratamento
(id, nome, quantidadeSessoes, valorTotal, id_paciente)
VALUES
(1, 'Hidratação e revitalização facial', 4, 440.00, 1),
(2, 'Protocolo de cuidado da pele', 3, 660.00, 2),
(3, 'Limpeza de pele periódica', 4, 600.00, 3),
(4, 'Protocolo de bem-estar corporal', 5, 600.00, 4),
(5, 'Hidratação facial', 4, 440.00, 5),
(6, 'Revitalização facial', 3, 510.00, 6);

-- =========================================
-- 10. SERVIÇOS VINCULADOS A TRATAMENTOS
-- =========================================

INSERT INTO tratamento_servico
(id, id_tratamento, id_servico, valorUnitario)
VALUES
(1, 1, 2, 110.00),
(2, 1, 8, 110.00),
(3, 2, 3, 220.00),
(4, 2, 8, 220.00),
(5, 3, 1, 150.00),
(6, 4, 5, 120.00),
(7, 5, 2, 110.00),
(8, 6, 8, 170.00);

-- =========================================
-- 11. AGENDAMENTOS
-- Inclui tipo_agendamento e id_tratamento integrados
-- =========================================

INSERT INTO agendamento
(id, data, status, observacao, id_profissional, id_paciente, tipo_agendamento, id_tratamento)
VALUES
(1, '2026-10-18', 'Concluído', 'Sessão inicial de hidratação e revitalização facial', 1, 1, 'Execução de Serviço', 1),
(2, '2026-10-19', 'Concluído', 'Avaliação estética facial para análise de textura e manchas', 1, 2, 'Avaliação Clínica', NULL),
(3, '2026-10-24', 'Agendado', 'Sessão 1 do protocolo de limpeza de pele periódica', 1, 3, 'Execução de Serviço', 3),
(4, '2026-10-25', 'Agendado', 'Sessão 1 do protocolo corporal com drenagem', 2, 4, 'Execução de Serviço', 4),
(5, '2026-10-26', 'Agendado', 'Sessão 2 do plano de hidratação e revitalização', 1, 1, 'Execução de Serviço', 1),
(6, '2026-10-27', 'Agendado', 'Sessão de hidratação facial', 1, 5, 'Execução de Serviço', 5),
(7, '2026-10-28', 'Agendado', 'Consulta de avaliação clínica pré-procedimento', 1, 6, 'Avaliação Clínica', NULL),
(8, '2026-10-29', 'Agendado', 'Sessão 1 do protocolo de cuidado da pele', 1, 2, 'Execução de Serviço', 2),
(9, '2026-11-03', 'Agendado', 'Sessão 2 de limpeza de pele periódica', 1, 3, 'Execução de Serviço', 3),
(10, '2026-11-05', 'Agendado', 'Sessão 2 de bem-estar corporal', 2, 4, 'Execução de Serviço', 4);

-- =========================================
-- 12. AGENDAMENTO E SERVIÇOS
-- Compatibilidade com relatórios e regras de exclusão de serviço
-- =========================================

INSERT INTO agendamento_servico (id_agendamento, id_servico) VALUES
(1, 2),
(1, 8),
(2, 7),
(3, 1),
(4, 5),
(5, 2),
(5, 8),
(6, 2),
(7, 7),
(8, 3),
(8, 8),
(9, 1),
(10, 5);

-- =========================================
-- 13. AVALIAÇÕES CLÍNICAS
-- =========================================

INSERT INTO avaliacao
(id, dataAvaliacao, queixa, resultado, id_agendamento)
VALUES
(1, '2026-10-19', 'Queixa de manchas superficiais e textura áspera na fronte.', 'Pele sensível com fotoenvelhecimento leve. Indicado protocolo de peeling suave e revitalização.', 2);

-- =========================================
-- 14. ATENDIMENTOS
-- Vinculados ao agendamento, tratamento e avaliação
-- =========================================

INSERT INTO atendimento
(id, data, horarioInicio, horarioFim, observacoes, tipo, status, id_agendamento, id_tratamento, id_avaliacao)
VALUES
(1, '2026-10-18', '2026-10-18 14:00:00', '2026-10-18 15:30:00', 'Procedimentos de hidratação e revitalização executados com sucesso. Paciente orientada sobre uso de protetor solar.', 'Consulta', 'Concluido', 1, 1, NULL);

-- =========================================
-- 15. RECEITA FINANCEIRA
-- =========================================

INSERT INTO Receita_financeira
(id, data, valor, pagamento, id_atendimento)
VALUES
(1, '2026-10-18', 220.00, 'PIX', 1);