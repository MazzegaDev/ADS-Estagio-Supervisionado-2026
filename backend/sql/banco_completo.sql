-- =====================================================================
-- BANCO DE DADOS SAGE_DER - SISTEMA DE CLÍNICA ESTÉTICA
-- ESTRUTURA COMPLETA + DADOS INICIAIS (SEED)
-- Fluxo integrado: Agendamento -> Tratamento -> Avaliação -> Atendimento
-- =====================================================================

CREATE DATABASE IF NOT EXISTS sage_der;
USE sage_der;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- 1. LIMPEZA DE TABELAS EXISTENTES
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS ItensReceita;
DROP TABLE IF EXISTS Receita_Medica;
DROP TABLE IF EXISTS Receita_financeira;
DROP TABLE IF EXISTS foto;
DROP TABLE IF EXISTS progressao;
DROP TABLE IF EXISTS atendimento;
DROP TABLE IF EXISTS avaliacao;
DROP TABLE IF EXISTS agendamento_servico;
DROP TABLE IF EXISTS ServicoInsumo;
DROP TABLE IF EXISTS tratamento_servico;
DROP TABLE IF EXISTS anamnese;
DROP TABLE IF EXISTS agendamento;
DROP TABLE IF EXISTS Tratamento;
DROP TABLE IF EXISTS profissional;
DROP TABLE IF EXISTS log;
DROP TABLE IF EXISTS Medicamentos;
DROP TABLE IF EXISTS Insumos;
DROP TABLE IF EXISTS servico;
DROP TABLE IF EXISTS paciente;
DROP TABLE IF EXISTS usuario;

-- ---------------------------------------------------------------------
-- 2. CRIAÇÃO DAS TABELAS
-- ---------------------------------------------------------------------

CREATE TABLE Insumos (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(100) NOT NULL,
  quantidade int NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE Medicamentos (
  id int NOT NULL AUTO_INCREMENT,
  principioAtivo varchar(100) NOT NULL,
  tipo enum('Interno','Externo') NOT NULL,
  modoDeConsumo enum('Oral','Intravenosa','Intramuscular','Dermatológica','Nasal','Inalatória','Subcutanea','Oftálmica','Inalatória por via oral') DEFAULT NULL,
  unidadeDeMedida varchar(100) DEFAULT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE paciente (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(100) NOT NULL,
  cpf varchar(14) NOT NULL,
  dataNascimento date DEFAULT NULL,
  telefone varchar(20) DEFAULT NULL,
  observacoes varchar(255) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY cpf (cpf)
);

CREATE TABLE usuario (
  id int NOT NULL AUTO_INCREMENT,
  email varchar(100) NOT NULL,
  senha varchar(255) NOT NULL,
  perfil varchar(50) NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE profissional (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(100) NOT NULL,
  cpf varchar(14) NOT NULL,
  telefone varchar(20) DEFAULT NULL,
  especialidade varchar(50) DEFAULT NULL,
  id_usuario int DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY cpf (cpf),
  KEY id_usuario (id_usuario),
  CONSTRAINT profissional_ibfk_1 FOREIGN KEY (id_usuario) REFERENCES usuario (id) ON DELETE CASCADE
);

CREATE TABLE servico (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(100) NOT NULL,
  duracao time NOT NULL,
  valor float NOT NULL,
  PRIMARY KEY (id)
);

CREATE TABLE Tratamento (
  id int NOT NULL AUTO_INCREMENT,
  nome varchar(100) NOT NULL,
  quantidadeSessoes int NOT NULL,
  valorTotal float NOT NULL,
  id_paciente int NOT NULL,
  PRIMARY KEY (id),
  KEY id_paciente (id_paciente),
  CONSTRAINT Tratamento_ibfk_1 FOREIGN KEY (id_paciente) REFERENCES paciente (id) ON DELETE CASCADE
);

CREATE TABLE agendamento (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  age_hora time NOT NULL DEFAULT '08:00:00',
  status varchar(50) NOT NULL,
  observacao varchar(555) DEFAULT NULL,
  id_profissional int NOT NULL,
  id_paciente int DEFAULT NULL,
  tipo_agendamento varchar(30) NOT NULL DEFAULT 'Execução de Serviço',
  id_tratamento int DEFAULT NULL,
  PRIMARY KEY (id),
  KEY id_profissional (id_profissional),
  KEY id_paciente (id_paciente),
  KEY id_tratamento (id_tratamento),
  CONSTRAINT agendamento_ibfk_1 FOREIGN KEY (id_profissional) REFERENCES profissional (id) ON DELETE CASCADE,
  CONSTRAINT agendamento_ibfk_2 FOREIGN KEY (id_paciente) REFERENCES paciente (id),
  CONSTRAINT agendamento_ibfk_3 FOREIGN KEY (id_tratamento) REFERENCES Tratamento (id) ON DELETE SET NULL
);

CREATE TABLE agendamento_servico (
  id_agendamento int NOT NULL,
  id_servico int NOT NULL,
  PRIMARY KEY (id_agendamento, id_servico),
  KEY id_servico (id_servico),
  CONSTRAINT agendamento_servico_ibfk_1 FOREIGN KEY (id_agendamento) REFERENCES agendamento (id) ON DELETE CASCADE,
  CONSTRAINT agendamento_servico_ibfk_2 FOREIGN KEY (id_servico) REFERENCES servico (id) ON DELETE CASCADE
);

CREATE TABLE ServicoInsumo (
  id int NOT NULL AUTO_INCREMENT,
  unidades int NOT NULL,
  id_servico int NOT NULL,
  id_insumo int NOT NULL,
  PRIMARY KEY (id),
  KEY id_servico (id_servico),
  KEY id_insumo (id_insumo),
  CONSTRAINT ServicoInsumo_ibfk_1 FOREIGN KEY (id_servico) REFERENCES servico (id) ON DELETE CASCADE,
  CONSTRAINT ServicoInsumo_ibfk_2 FOREIGN KEY (id_insumo) REFERENCES Insumos (id) ON DELETE CASCADE
);

CREATE TABLE tratamento_servico (
  id int NOT NULL AUTO_INCREMENT,
  id_tratamento int NOT NULL,
  id_servico int NOT NULL,
  valorUnitario float NOT NULL,
  PRIMARY KEY (id),
  KEY id_tratamento (id_tratamento),
  KEY id_servico (id_servico),
  CONSTRAINT tratamento_servico_ibfk_1 FOREIGN KEY (id_tratamento) REFERENCES Tratamento (id) ON DELETE CASCADE,
  CONSTRAINT tratamento_servico_ibfk_2 FOREIGN KEY (id_servico) REFERENCES servico (id) ON DELETE CASCADE
);

CREATE TABLE anamnese (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  queixaPrincipal varchar(950) NOT NULL,
  tempoProblema date NOT NULL,
  statusProblema varchar(90) NOT NULL,
  historicoCrises varchar(950) NOT NULL,
  doencasAtuais varchar(950) NOT NULL,
  problemasEndocrinos varchar(950) NOT NULL,
  medicamentosEmUso varchar(950) NOT NULL,
  alergias varchar(950) NOT NULL,
  historicoFamiliar varchar(950) NOT NULL,
  observacoes varchar(950) NOT NULL,
  id_paciente int NOT NULL,
  PRIMARY KEY (id),
  KEY id_paciente (id_paciente),
  CONSTRAINT anamnese_ibfk_1 FOREIGN KEY (id_paciente) REFERENCES paciente (id) ON DELETE CASCADE
);

CREATE TABLE avaliacao (
  id int NOT NULL AUTO_INCREMENT,
  dataAvaliacao date NOT NULL,
  queixa varchar(990) DEFAULT NULL,
  resultado varchar(300) DEFAULT NULL,
  id_agendamento int NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY id_agendamento_tipo (id_agendamento, tipo),
  CONSTRAINT avaliacao_ibfk_1 FOREIGN KEY (id_agendamento) REFERENCES agendamento (id) ON DELETE CASCADE
);

CREATE TABLE atendimento (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  horarioInicio datetime NOT NULL,
  horarioFim datetime DEFAULT NULL,
  observacoes varchar(300) DEFAULT NULL,
  tipo enum('Consulta','Retorno') NOT NULL,
  status enum('Concluido','Não iniciado','Iniciado','Cancelado') NOT NULL,
  id_agendamento int NOT NULL,
  id_tratamento int NOT NULL,
  id_avaliacao int DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY id_agendamento (id_agendamento),
  KEY id_tratamento (id_tratamento),
  KEY id_avaliacao (id_avaliacao),
  CONSTRAINT atendimento_ibfk_1 FOREIGN KEY (id_tratamento) REFERENCES Tratamento (id) ON DELETE CASCADE,
  CONSTRAINT atendimento_ibfk_2 FOREIGN KEY (id_agendamento) REFERENCES agendamento (id) ON DELETE CASCADE,
  CONSTRAINT atendimento_ibfk_3 FOREIGN KEY (id_avaliacao) REFERENCES avaliacao (id) ON DELETE RESTRICT
);

CREATE TABLE Receita_Medica (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  id_paciente int NOT NULL,
  id_atendimento int NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY id_atendimento (id_atendimento),
  KEY id_paciente (id_paciente),
  CONSTRAINT Receita_Medica_ibfk_1 FOREIGN KEY (id_paciente) REFERENCES paciente (id),
  CONSTRAINT Receita_Medica_ibfk_2 FOREIGN KEY (id_atendimento) REFERENCES atendimento (id) ON DELETE CASCADE
);

CREATE TABLE ItensReceita (
  id int NOT NULL AUTO_INCREMENT,
  dosagem decimal(10,2) NOT NULL,
  observacao varchar(500) NOT NULL,
  tempoConsumo varchar(45) NOT NULL,
  id_receita_medica int NOT NULL,
  id_medicamento int NOT NULL,
  PRIMARY KEY (id),
  KEY id_receita_medica (id_receita_medica),
  KEY id_medicamento (id_medicamento),
  CONSTRAINT ItensReceita_ibfk_1 FOREIGN KEY (id_receita_medica) REFERENCES Receita_Medica (id) ON DELETE CASCADE,
  CONSTRAINT ItensReceita_ibfk_2 FOREIGN KEY (id_medicamento) REFERENCES Medicamentos (id) ON DELETE CASCADE
);

CREATE TABLE Receita_financeira (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  valor float NOT NULL,
  pagamento varchar(50) NOT NULL,
  id_atendimento int NOT NULL,
  PRIMARY KEY (id),
  KEY id_atendimento (id_atendimento),
  CONSTRAINT Receita_financeira_ibfk_1 FOREIGN KEY (id_atendimento) REFERENCES atendimento (id) ON DELETE CASCADE
);

CREATE TABLE progressao (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  descricao varchar(300) DEFAULT NULL,
  id_paciente int NOT NULL,
  id_atendimento int NOT NULL,
  PRIMARY KEY (id),
  KEY id_paciente (id_paciente),
  KEY id_atendimento (id_atendimento),
  CONSTRAINT progressao_ibfk_1 FOREIGN KEY (id_paciente) REFERENCES paciente (id) ON DELETE CASCADE,
  CONSTRAINT progressao_ibfk_2 FOREIGN KEY (id_atendimento) REFERENCES atendimento (id) ON DELETE CASCADE
);

CREATE TABLE foto (
  id int NOT NULL AUTO_INCREMENT,
  caminho varchar(255) NOT NULL,
  descricao varchar(255) DEFAULT NULL,
  legenda varchar(255) DEFAULT NULL,
  tipo varchar(30) NOT NULL,
  id_progressao int NOT NULL,
  PRIMARY KEY (id),
  KEY id_progressao (id_progressao),
  CONSTRAINT foto_ibfk_1 FOREIGN KEY (id_progressao) REFERENCES progressao (id) ON DELETE CASCADE
);

CREATE TABLE log (
  id int NOT NULL AUTO_INCREMENT,
  id_usuario int DEFAULT NULL,
  acao varchar(50) NOT NULL,
  modulo varchar(50) NOT NULL,
  registro_id int DEFAULT NULL,
  descricao varchar(255) DEFAULT NULL,
  data datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY id_usuario (id_usuario),
  CONSTRAINT log_ibfk_1 FOREIGN KEY (id_usuario) REFERENCES usuario (id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------
-- 3. INSERÇÃO DE DADOS INICIAIS (SEED)
-- ---------------------------------------------------------------------

-- USUÁRIOS
INSERT INTO usuario (id, email, senha, perfil) VALUES
(1, 'admin@clinicasage.com.br', '$2b$10$hash_ficticio_admin', 'ADM'),
(2, 'mariana@clinicasage.com.br', '$2b$10$hash_ficticio_mariana', 'PROFISSIONAL'),
(3, 'camila@clinicasage.com.br', '$2b$10$hash_ficticio_camila', 'PROFISSIONAL');

-- PROFISSIONAIS
INSERT INTO profissional (id, nome, cpf, telefone, especialidade, id_usuario) VALUES
(1, 'Mariana Costa Ferreira', '111.222.333-44', '(18) 99111-2233', 'Estética facial', 2),
(2, 'Camila Rodrigues Almeida', '222.333.444-55', '(18) 99222-3344', 'Estética corporal', 3);

-- PACIENTES
INSERT INTO paciente (id, nome, cpf, dataNascimento, telefone, observacoes) VALUES
(1, 'Patrícia Almeida Santos', '123.456.789-01', '1992-04-15', '(18) 99811-2233', 'Interesse em tratamento facial e hidratação da pele'),
(2, 'Fernanda Oliveira Lima', '234.567.890-12', '1987-09-22', '(18) 99822-3344', 'Busca melhora na textura da pele'),
(3, 'Juliana Martins Ribeiro', '345.678.901-23', '1995-01-08', '(18) 99833-4455', 'Interesse em limpeza de pele'),
(4, 'Amanda Souza Carvalho', '456.789.012-34', '1990-11-30', '(18) 99844-5566', 'Interesse em tratamento corporal'),
(5, 'Beatriz Mendes Rocha', '567.890.123-45', '1985-06-12', '(18) 99855-6677', 'Acompanhamento estético periódico'),
(6, 'Larissa Fernandes Costa', '678.901.234-56', '1998-03-27', '(18) 99866-7788', 'Interesse em revitalização facial');

-- SERVIÇOS
INSERT INTO servico (id, nome, duracao, valor) VALUES
(1, 'Limpeza de pele profunda', '01:00:00', 150.00),
(2, 'Hidratação facial', '00:45:00', 110.00),
(3, 'Peeling químico superficial', '00:50:00', 220.00),
(4, 'Massagem modeladora', '01:00:00', 130.00),
(5, 'Drenagem linfática', '00:50:00', 120.00),
(6, 'Microagulhamento facial', '01:15:00', 280.00),
(7, 'Avaliação estética facial', '00:30:00', 80.00),
(8, 'Revitalização facial', '00:45:00', 170.00);

-- INSUMOS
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

-- MEDICAMENTOS
INSERT INTO Medicamentos (id, principioAtivo, tipo, modoDeConsumo, unidadeDeMedida) VALUES
(1, 'Ácido hialurônico', 'Externo', 'Dermatológica', 'Aplicação'),
(2, 'Ácido glicólico', 'Externo', 'Dermatológica', 'Aplicação'),
(3, 'Dexpantenol', 'Externo', 'Dermatológica', 'Aplicação'),
(4, 'Vitamina C', 'Externo', 'Dermatológica', 'Gotas'),
(5, 'Clorexidina', 'Externo', 'Dermatológica', 'Aplicação'),
(6, 'Protetor solar FPS 50', 'Externo', 'Dermatológica', 'Aplicação'),
(7, 'Creme hidratante', 'Externo', 'Dermatológica', 'Aplicação');

-- SERVIÇO E INSUMO
INSERT INTO ServicoInsumo (id, unidades, id_servico, id_insumo) VALUES
(1, 1, 1, 2), (2, 2, 1, 3), (3, 2, 1, 4), (4, 1, 1, 6),
(5, 1, 2, 1), (6, 1, 2, 5), (7, 1, 2, 6),
(8, 2, 3, 3), (9, 2, 3, 4),
(10, 1, 4, 9),
(11, 1, 5, 9),
(12, 2, 6, 3), (13, 2, 6, 4), (14, 1, 6, 5),
(15, 1, 8, 1), (16, 1, 8, 5);

-- ANAMNESE
INSERT INTO anamnese (id, data, queixaPrincipal, tempoProblema, statusProblema, historicoCrises, doencasAtuais, problemasEndocrinos, medicamentosEmUso, alergias, historicoFamiliar, observacoes, id_paciente) VALUES
(1, '2026-09-01', 'Ressecamento e perda de viço facial', '2025-06-01', 'ESTAVEL', 'Sem crises relatadas', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Nega alergias conhecidas', 'Sem histórico relevante informado', 'Deseja melhorar a hidratação da pele', 1),
(2, '2026-09-02', 'Textura irregular e manchas superficiais', '2024-01-01', 'AUMENTANDO', 'Relata aumento gradual das manchas', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Nega alergias conhecidas', 'Sem histórico relevante informado', 'Avaliar sensibilidade cutânea antes dos procedimentos', 2),
(3, '2026-09-03', 'Cravos e oleosidade na zona T', '2025-02-01', 'ESTAVEL', 'Episódios ocasionais de acne', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Relata sensibilidade a fragrâncias', 'Histórico familiar de acne', 'Priorizar produtos adequados à pele sensível', 3),
(4, '2026-09-04', 'Incômodo com retenção de líquidos', '2025-08-01', 'ESTAVEL', 'Sem crises relatadas', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Nega alergias conhecidas', 'Sem histórico relevante informado', 'Realizar avaliação antes de definir o protocolo', 4),
(5, '2026-09-05', 'Ressecamento e aparência opaca da pele', '2025-01-01', 'DIMINUINDO', 'Sem crises relatadas', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Nega alergias conhecidas', 'Sem histórico relevante informado', 'Acompanhar resposta à rotina de cuidados', 5),
(6, '2026-09-06', 'Perda de viço e irregularidade da textura facial', '2025-03-01', 'ESTAVEL', 'Sem crises relatadas', 'Nenhuma informada', 'Nenhum informado', 'Nenhum informado', 'Nega alergias conhecidas', 'Sem histórico relevante informado', 'Necessita avaliação profissional antes de procedimentos', 6);

-- TRATAMENTOS (Planos com sessões e valor total)
INSERT INTO Tratamento (id, nome, quantidadeSessoes, valorTotal, id_paciente) VALUES
(1, 'Hidratação e revitalização facial', 4, 440.00, 1),
(2, 'Protocolo de cuidado da pele', 3, 660.00, 2),
(3, 'Limpeza de pele periódica', 4, 600.00, 3),
(4, 'Protocolo de bem-estar corporal', 5, 600.00, 4),
(5, 'Hidratação facial', 4, 440.00, 5),
(6, 'Revitalização facial', 3, 510.00, 6);

-- SERVIÇOS DO TRATAMENTO
INSERT INTO tratamento_servico (id, id_tratamento, id_servico, valorUnitario) VALUES
(1, 1, 2, 110.00),
(2, 1, 8, 110.00),
(3, 2, 3, 220.00),
(4, 2, 8, 220.00),
(5, 3, 1, 150.00),
(6, 4, 5, 120.00),
(7, 5, 2, 110.00),
(8, 6, 8, 170.00);

-- AGENDAMENTOS (Com tipo_agendamento e id_tratamento integrados)
INSERT INTO agendamento (id, data, status, observacao, id_profissional, id_paciente, tipo_agendamento, id_tratamento) VALUES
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

-- AGENDAMENTO E SERVIÇOS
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

-- AVALIAÇÃO CLÍNICA
INSERT INTO avaliacao (id, dataAvaliacao, queixa, resultado, id_agendamento) VALUES
(1, '2026-10-19', 'Queixa de manchas superficiais e textura áspera na fronte.', 'Pele sensível com fotoenvelhecimento leve. Indicado protocolo de peeling suave e revitalização.', 2);

-- ATENDIMENTOS (Integrados ao agendamento e tratamento)
INSERT INTO atendimento (id, data, horarioInicio, horarioFim, observacoes, tipo, status, id_agendamento, id_tratamento, id_avaliacao) VALUES
(1, '2026-10-18', '2026-10-18 14:00:00', '2026-10-18 15:30:00', 'Procedimentos de hidratação e revitalização executados com sucesso. Paciente orientada sobre uso de protetor solar.', 'Consulta', 'Concluido', 1, 1, NULL),
(2, '2026-10-24', '2026-10-24 10:00:00', '2026-10-24 11:00:00', 'Sessão 1 de limpeza de pele realizada com sucesso.', 'Consulta', 'Concluido', 3, 3, NULL),
(3, '2026-10-25', '2026-10-25 14:00:00', NULL, 'Atendimento em andamento. Drenagem iniciada.', 'Consulta', 'Iniciado', 4, 4, NULL),
(4, '2026-10-26', '2026-10-26 09:00:00', '2026-10-26 10:15:00', 'Sessão 2 de hidratação facial concluída.', 'Retorno', 'Concluido', 5, 1, NULL),
(5, '2026-10-27', '2026-10-27 15:00:00', NULL, 'Aguardando chegada da paciente na recepção.', 'Consulta', 'Não iniciado', 6, 5, NULL),
(6, '2026-10-29', '2026-10-29 16:00:00', NULL, 'Atendimento cancelado por solicitação do paciente.', 'Consulta', 'Cancelado', 8, 2, NULL);

-- RECEITA FINANCEIRA
INSERT INTO Receita_financeira (id, data, valor, pagamento, id_atendimento) VALUES
(1, '2026-10-18', 220.00, 'PIX', 1);

SET FOREIGN_KEY_CHECKS = 1;
