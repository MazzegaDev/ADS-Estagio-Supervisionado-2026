USE sage_der;

-- 1. Adiciona a coluna id_paciente na tabela agendamento
ALTER TABLE agendamento ADD COLUMN id_paciente INT;

-- 2. Cria o vínculo (Chave Estrangeira) com a tabela paciente
ALTER TABLE agendamento ADD CONSTRAINT fk_agendamento_paciente 
FOREIGN KEY (id_paciente) REFERENCES paciente(id);

-- ============================================================
-- 1. USUÁRIOS
-- ============================================================

INSERT INTO usuario (email, senha, perfil) VALUES
('admin@sageclinica.com.br', '$2b$10$senha_admin', 'ADM'),
('ana.silva@sageclinica.com.br', '$2b$10$senha_ana', 'ADM'),
('carolina.souza@sageclinica.com.br', '$2b$10$senha_carolina', 'ADM');


-- ============================================================
-- 2. PACIENTES
-- ============================================================

INSERT INTO paciente
(nome, cpf, dataNascimento, telefone, observacoes)
VALUES
('Larissa Costa', '123.456.789-01', '1995-04-18', '(18) 99821-4455',
 'Paciente interessada em tratamento facial e controle de acne.'),

('Patrícia Almeida', '234.567.890-12', '1988-09-25', '(18) 99732-1188',
 'Busca tratamento para manchas e rejuvenescimento facial.'),

('Mariana Oliveira', '345.678.901-23', '1992-02-10', '(18) 99654-7721',
 'Interesse em tratamento corporal e redução de medidas.'),

('Juliana Martins', '456.789.012-34', '1999-11-03', '(18) 99876-3312',
 'Paciente realizando tratamento para acne e oleosidade.'),

('Camila Ferreira', '567.890.123-45', '1985-06-29', '(18) 99711-9044',
 'Interesse em tratamento de rejuvenescimento.'),

('Beatriz Santos', '678.901.234-56', '1997-12-15', '(18) 99622-5533',
 'Paciente realizando tratamento corporal.');

-- ============================================================
-- 3. PROFISSIONAIS
-- ============================================================

INSERT INTO profissional
(nome, cpf, telefone, especialidade, id_usuario)
VALUES
('Ana Paula Silva', '111.222.333-44', '(18) 99777-1122',
 'Estética Facial', 2),

('Carolina Souza', '222.333.444-55', '(18) 99888-2233',
 'Estética Corporal', 3);

-- ============================================================
-- 4. SERVIÇOS
-- ============================================================

INSERT INTO servico
(nome, duracao, valor)
VALUES
('Limpeza de Pele', '01:00:00', 120.00),
('Peeling Químico', '01:00:00', 180.00),
('Microagulhamento Facial', '01:30:00', 250.00),
('Drenagem Linfática', '01:00:00', 100.00),
('Massagem Modeladora', '01:00:00', 110.00),
('Tratamento para Acne', '01:00:00', 150.00),
('Clareamento Facial', '01:15:00', 200.00),
('Rejuvenescimento Facial', '01:30:00', 280.00);

-- ============================================================
-- 5. INSUMOS
-- ============================================================

INSERT INTO Insumos
(nome, quantidade)
VALUES
('Luvas descartáveis', 500),
('Máscara descartável', 300),
('Gaze estéril', 200),
('Algodão', 100),
('Ácido glicólico', 20),
('Ácido salicílico', 15),
('Sérum de vitamina C', 25),
('Protetor solar facial', 30),
('Gel de limpeza facial', 40),
('Creme hidratante facial', 35),
('Esfoliante facial', 25),
('Soro fisiológico', 30);

-- ============================================================
-- 6. MEDICAMENTOS
-- ============================================================

INSERT INTO Medicamentos
(principioAtivo, tipo, modoDeConsumo, unidadeDeMedida)
VALUES
('Clindamicina', 'Externo', 'Dermatológica', 'Aplicação'),

('Ácido Azelaico', 'Externo', 'Dermatológica', 'Aplicação'),

('Tretinoína', 'Externo', 'Dermatológica', 'Aplicação'),

('Ácido Salicílico', 'Externo', 'Dermatológica', 'Aplicação'),

('Ácido Glicólico', 'Externo', 'Dermatológica', 'Aplicação'),

('Dexpantenol', 'Externo', 'Dermatológica', 'Aplicação'),

('Ácido Hialurônico', 'Externo', 'Dermatológica', 'Aplicação'),

('Dipirona Sódica', 'Interno', 'Oral', 'Comprimido'),

('Paracetamol', 'Interno', 'Oral', 'Comprimido'),

('Ibuprofeno', 'Interno', 'Oral', 'Comprimido'),

('Cloreto de Sódio', 'Externo', 'Nasal', 'Aplicação'),

('Ácido Hialurônico', 'Externo', 'Oftálmica', 'Gotas');


-- ============================================================
-- 7. SERVIÇOS x INSUMOS
-- ============================================================

INSERT INTO ServicoInsumo
(unidades, id_servico, id_insumo)
VALUES
-- Limpeza de pele
(2, 1, 1),
(1, 1, 2),
(5, 1, 4),
(1, 1, 9),
(1, 1, 10),
(1, 1, 11),

-- Peeling químico
(2, 2, 1),
(1, 2, 2),
(1, 2, 5),
(1, 2, 6),
(2, 2, 4),
(1, 2, 8),

-- Microagulhamento
(2, 3, 1),
(1, 3, 2),
(5, 3, 3),
(2, 3, 4),
(1, 3, 7),
(1, 3, 8),

-- Drenagem
(2, 4, 1),
(1, 4, 2),

-- Massagem modeladora
(2, 5, 1),
(1, 5, 2),

-- Tratamento para acne
(2, 6, 1),
(1, 6, 2),
(1, 6, 6),
(1, 6, 9),
(1, 6, 10),

-- Clareamento
(2, 7, 1),
(1, 7, 2),
(1, 7, 5),
(1, 7, 7),
(1, 7, 8),

-- Rejuvenescimento
(2, 8, 1),
(1, 8, 2),
(1, 8, 7),
(1, 8, 8);


-- ============================================================
-- 8. ANAMNESES
-- ============================================================

INSERT INTO anamnese
(data, queixaPrincipal, tempoProblema, statusProblema,
 historicoCrises, doencasAtuais, problemasEndocrinos,
 medicamentosEmUso, alergias, historicoFamiliar,
 observacoes, id_paciente)
VALUES

('2026-08-05',
 'Acne facial e oleosidade excessiva na região da testa e nariz.',
 '2024-01-01',
 'ESTAVEL',
 'Apresenta episódios de aumento da acne em períodos de maior estresse.',
 'Nega doenças atuais relevantes.',
 'Nega alterações endocrinas conhecidas.',
 'Não faz uso contínuo de medicamentos.',
 'Nega alergias conhecidas.',
 'Mãe com histórico de acne na adolescência.',
 'Pele oleosa e sensível.',
 1),

('2026-08-07',
 'Manchas faciais e sinais iniciais de envelhecimento.',
 '2022-06-01',
 'AUMENTANDO',
 'Manchas aumentaram após exposição solar.',
 'Nega doenças atuais.',
 'Nega alterações endocrinas.',
 'Não faz uso contínuo.',
 'Nega alergias.',
 'Histórico familiar de melasma.',
 'Recomendada utilização diária de protetor solar.',
 2),

('2026-08-10',
 'Gordura localizada e retenção de líquidos.',
 '2025-03-01',
 'ESTAVEL',
 'Retenção de líquidos principalmente ao final do dia.',
 'Nega doenças atuais.',
 'Nega alterações endocrinas.',
 'Não utiliza medicamentos contínuos.',
 'Nega alergias.',
 'Sem histórico familiar relevante.',
 'Paciente busca tratamento corporal.',
 3),

('2026-08-12',
 'Acne, cravos e oleosidade facial.',
 '2025-05-01',
 'AUMENTANDO',
 'Crises recorrentes principalmente na região mandibular.',
 'Nega doenças atuais.',
 'Nega alterações endocrinas.',
 'Não utiliza medicamentos.',
 'Nega alergias.',
 'Histórico familiar de acne.',
 'Pele oleosa.',
 4),

('2026-08-15',
 'Linhas finas e perda de viço da pele.',
 '2023-01-01',
 'AUMENTANDO',
 'Alterações percebidas gradualmente.',
 'Nega doenças atuais.',
 'Nega alterações endocrinas.',
 'Não utiliza medicamentos contínuos.',
 'Nega alergias.',
 'Histórico familiar de envelhecimento cutâneo.',
 'Pele levemente ressecada.',
 5),

('2026-08-18',
 'Celulite e gordura localizada em região abdominal.',
 '2024-08-01',
 'ESTAVEL',
 'Celulite sem alterações significativas recentes.',
 'Nega doenças atuais.',
 'Nega alterações endocrinas.',
 'Não utiliza medicamentos.',
 'Nega alergias.',
 'Sem histórico familiar relevante.',
 'Busca melhora do contorno corporal.',
 6);


-- ============================================================
-- 9. TRATAMENTOS
-- ============================================================

INSERT INTO Tratamento
(nome, quantidadeSessoes, valorTotal, id_paciente)
VALUES
('Tratamento Facial para Acne', 5, 650.00, 1),
('Clareamento e Rejuvenescimento Facial', 4, 850.00, 2),
('Drenagem Linfática Corporal', 10, 900.00, 3),
('Tratamento Intensivo para Acne', 6, 780.00, 4),
('Rejuvenescimento Facial', 5, 1200.00, 5),
('Tratamento Corporal', 8, 880.00, 6);


-- ============================================================
-- 10. TRATAMENTO x SERVIÇO
-- ============================================================

INSERT INTO tratamento_servico
(id_tratamento, id_servico, valorUnitario)
VALUES
-- Larissa
(1, 1, 120.00),
(1, 6, 150.00),

-- Patrícia
(2, 2, 180.00),
(2, 7, 200.00),
(2, 8, 280.00),

-- Mariana
(3, 4, 100.00),

-- Juliana
(4, 1, 120.00),
(4, 6, 150.00),

-- Camila
(5, 3, 250.00),
(5, 8, 280.00),

-- Beatriz
(6, 4, 100.00),
(6, 5, 110.00);


-- ============================================================
-- 11. AGENDAMENTOS
-- ============================================================

INSERT INTO agendamento
(data, status, observacao, id_profissional)
VALUES
('2026-09-01', 'CONCLUIDO',
 'Primeira sessão do tratamento facial.',
 1),

('2026-09-05', 'CONCLUIDO',
 'Avaliação e início do tratamento para manchas.',
 1),

('2026-09-08', 'CONCLUIDO',
 'Sessão de drenagem linfática.',
 2),

('2026-09-12', 'CONCLUIDO',
 'Sessão de tratamento para acne.',
 1),

('2026-09-15', 'CONCLUIDO',
 'Sessão de microagulhamento.',
 1),

('2026-09-20', 'AGENDADO',
 'Próxima sessão de drenagem.',
 2),

('2026-09-25', 'AGENDADO',
 'Sessão de rejuvenescimento.',
 1),

('2026-09-28', 'CANCELADO',
 'Paciente solicitou reagendamento.',
 2),

('2026-10-02', 'AGENDADO',
 'Retorno para acompanhamento da pele.',
 1),

('2026-10-05', 'AGENDADO',
 'Nova sessão do tratamento corporal.',
 2);


-- ============================================================
-- 12. AGENDAMENTO x SERVIÇO
-- ============================================================

INSERT INTO agendamento_servico
(id_agendamento, id_servico)
VALUES
(1, 1),
(1, 6),

(2, 2),
(2, 7),

(3, 4),

(4, 1),
(4, 6),

(5, 3),

(6, 4),

(7, 8),

(8, 5),

(9, 6),

(10, 4),
(10, 5);


-- ============================================================
-- 13. AVALIAÇÕES
-- ============================================================

INSERT INTO avaliacao
(dataAvaliacao, queixa, resultado, id_agendamento)
VALUES
('2026-09-01',
 'Acne e oleosidade facial.',
 'Pele oleosa, presença de comedões e algumas lesões inflamatórias.',
 1),

('2026-09-05',
 'Manchas e perda de uniformidade da pele.',
 'Presença de hiperpigmentação facial e sinais iniciais de fotoenvelhecimento.',
 2),

('2026-09-08',
 'Retenção de líquidos.',
 'Edema leve em membros inferiores.',
 3),

('2026-09-12',
 'Acne e cravos.',
 'Melhora parcial da oleosidade, mantendo algumas lesões.',
 4),

('2026-09-15',
 'Linhas finas e textura irregular.',
 'Textura irregular e linhas finas principalmente na região frontal.',
 5);


-- ============================================================
-- 14. ATENDIMENTOS
-- ============================================================

INSERT INTO atendimento
(data, horarioInicio, horarioFim, observacoes,
 tipo, id_agendamento, id_tratamento)
VALUES
('2026-09-01', '2026-09-01', '2026-09-01',
 'Realizada limpeza de pele e cuidados iniciais.',
 'CONSULTA', 1, 1),

('2026-09-05', '2026-09-05', '2026-09-05',
 'Realizado peeling químico e aplicação de produtos calmantes.',
 'CONSULTA', 2, 2),

('2026-09-08', '2026-09-08', '2026-09-08',
 'Realizada drenagem linfática.',
 'CONSULTA', 3, 3),

('2026-09-12', '2026-09-12', '2026-09-12',
 'Realizada limpeza e tratamento específico para acne.',
 'CONSULTA', 4, 4),

('2026-09-15', '2026-09-15', '2026-09-15',
 'Realizado microagulhamento facial.',
 'CONSULTA', 5, 5);


-- ============================================================
-- 15. PROGRESSÕES
-- ============================================================

INSERT INTO progressao
(data, descricao, id_paciente, id_atendimento)
VALUES
('2026-09-01',
 'Pele apresentou boa resposta à limpeza. Redução inicial da oleosidade.',
 1, 1),

('2026-09-05',
 'Após procedimento, paciente apresentou vermelhidão leve esperada.',
 2, 2),

('2026-09-08',
 'Paciente relatou sensação de leveza após a drenagem.',
 3, 3),

('2026-09-12',
 'Redução da oleosidade observada após procedimento.',
 4, 4),

('2026-09-15',
 'Procedimento realizado sem intercorrências. Pele apresentou vermelhidão leve.',
 5, 5);


-- ============================================================
-- 16. FOTOS DAS PROGRESSÕES
-- ============================================================

INSERT INTO foto
(caminho, descricao, tipo, id_progressao)
VALUES
('/uploads/pacientes/larissa/2026-09-01-antes.jpg',
 'Registro inicial da região facial.',
 'ANTES', 1),

('/uploads/pacientes/larissa/2026-09-01-depois.jpg',
 'Registro após limpeza de pele.',
 'DEPOIS', 1),

('/uploads/pacientes/patricia/2026-09-05-antes.jpg',
 'Registro inicial das manchas faciais.',
 'ANTES', 2),

('/uploads/pacientes/patricia/2026-09-05-depois.jpg',
 'Registro após procedimento.',
 'DEPOIS', 2),

('/uploads/pacientes/juliana/2026-09-12-antes.jpg',
 'Registro inicial da pele.',
 'ANTES', 4),

('/uploads/pacientes/juliana/2026-09-12-depois.jpg',
 'Registro após tratamento.',
 'DEPOIS', 4);


-- ============================================================
-- 17. FINANCEIRO
-- ============================================================

INSERT INTO Receita_financeira
(data, valor, pagamento, id_atendimento)
VALUES
('2026-09-01', 120.00, 'PIX', 1),
('2026-09-05', 180.00, 'CARTAO_CREDITO', 2),
('2026-09-08', 100.00, 'PIX', 3),
('2026-09-12', 150.00, 'DINHEIRO', 4),
('2026-09-15', 250.00, 'CARTAO_DEBITO', 5);


-- ============================================================
-- 18. RECEITAS MÉDICAS
-- ============================================================

INSERT INTO Receita_Medica
(data, id_paciente, id_atendimento)
VALUES
('2026-09-01', 1, 1),
('2026-09-05', 2, 2),
('2026-09-12', 4, 4);


-- ============================================================
-- 19. ITENS DAS RECEITAS
-- ============================================================

INSERT INTO ItensReceita
(dosagem, observacao, tempoConsumo, id_receita_medica, id_medicamento)
VALUES

-- Receita da Larissa
(1.00,
 'Aplicar uma fina camada sobre as regiões com acne.',
 '30 dias',
 1, 1),

(1.00,
 'Aplicar pela manhã após a higienização da pele.',
 'Uso contínuo',
 1, 3),

-- Receita da Patrícia
(1.00,
 'Aplicar à noite nas regiões com manchas.',
 '60 dias',
 2, 2),

(1.00,
 'Aplicar pela manhã após a higienização.',
 'Uso contínuo',
 2, 7),

-- Receita da Juliana
(1.00,
 'Aplicar uma fina camada sobre as áreas afetadas.',
 '30 dias',
 3, 1),

(1.00,
 'Aplicar à noite conforme orientação profissional.',
 '45 dias',
 3, 2);


-- ============================================================
-- 20. LOGS
-- ============================================================

INSERT INTO log
(id_usuario, acao, modulo, registro_id, descricao)
VALUES
(2, 'CADASTRO', 'PACIENTE', 1,
 'Cadastro da paciente Larissa Costa.'),

(2, 'CADASTRO', 'PACIENTE', 2,
 'Cadastro da paciente Patrícia Almeida.'),

(2, 'CADASTRO', 'TRATAMENTO', 1,
 'Cadastro do tratamento facial para acne.'),

(2, 'CADASTRO', 'AGENDAMENTO', 1,
 'Agendamento da primeira sessão de Larissa Costa.'),

(2, 'CONCLUSAO', 'ATENDIMENTO', 1,
 'Atendimento concluído sem intercorrências.'),

(2, 'CADASTRO', 'RECEITA_MEDICA', 1,
 'Receita médica vinculada ao atendimento de Larissa Costa.'),

(3, 'CADASTRO', 'AGENDAMENTO', 3,
 'Agendamento de drenagem linfática.'),

(3, 'CONCLUSAO', 'ATENDIMENTO', 3,
 'Atendimento de drenagem concluído.');