CREATE DATABASE IF NOT EXISTS sage_der;
USE sage_der;

SET FOREIGN_KEY_CHECKS = 0;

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
  UNIQUE KEY id_agendamento (id_agendamento),
  CONSTRAINT avaliacao_ibfk_1 FOREIGN KEY (id_agendamento) REFERENCES agendamento (id) ON DELETE CASCADE
);

CREATE TABLE atendimento (
  id int NOT NULL AUTO_INCREMENT,
  data date NOT NULL,
  horarioInicio date NOT NULL,
  horarioFim date DEFAULT NULL,
  observacoes varchar(300) DEFAULT NULL,
  tipo enum('Consulta','Retorno') NOT NULL,
  status enum('Concluido','Não iniciado','Iniciado') NOT NULL,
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

SET FOREIGN_KEY_CHECKS = 1;
