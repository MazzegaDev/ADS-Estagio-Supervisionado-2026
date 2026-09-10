CREATE DATABASE IF NOT EXISTS sage_der;
USE sage_der;

-- 1. TABELAS SEM CHAVES ESTRANGEIRAS (DEPENDÊNCIAS BASE)
CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(50) NOT NULL
);

CREATE TABLE log(
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    acao VARCHAR(50) NOT NULL,
    modulo VARCHAR(50) NOT NULL,
    registro_id INT,
    descricao VARCHAR(255),
    data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (id_usuario) REFERENCES usuario(id)

);

CREATE TABLE paciente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    dataNascimento DATE,
    telefone VARCHAR(20),
    observacoes TEXT
);

CREATE TABLE servico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    duracao TIME NOT NULL,
    valor FLOAT NOT NULL
);

CREATE TABLE Insumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    quantidade INT NOT NULL
);

CREATE TABLE Medicamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    principioAtivo VARCHAR(100) NOT NULL
);

-- 2. TABELAS COM DEPENDÊNCIA DIRETA (NÍVEL 1)
CREATE TABLE profissional (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    especialidade VARCHAR(50),
    id_usuario INT NOT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id)
);

CREATE TABLE anamnese (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    queixaPrincipal VARCHAR(150) NOT NULL,
    tempoProblema DATE NOT NULL, -- Primeira ocorrencia do problema
    statusProblema VARCHAR(50) NOT NULL, -- ESTAVEL, AUMENTANDO, DIMINUINDO
    historicoCrises VARCHAR(150) NOT NULL,
    doencasAtuais VARCHAR(150) NOT NULL,
    problemasEndocrinos VARCHAR(150) NOT NULL,
    medicamentosEmUso VARCHAR(150) NOT NULL,
    alergias VARCHAR(150) NOT NULL,
    historicoFamiliar VARCHAR(150) NOT NULL,
    observacoes VARCHAR(150) NOT NULL,
    id_paciente INT NOT NULL,
    FOREIGN KEY (id_paciente) REFERENCES paciente(id) ON DELETE CASCADE
);

CREATE TABLE ServicoInsumo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    unidades INT NOT NULL,
    id_servico INT NOT NULL,
    id_insumo INT NOT NULL,
    FOREIGN KEY (id_servico) REFERENCES servico(id),
    FOREIGN KEY (id_insumo) REFERENCES Insumos(id)
);

-- 3. TABELAS DE AGENDAMENTO E VÍNCULOS
CREATE TABLE agendamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    status VARCHAR(50) NOT NULL,
    observacao TEXT,
    id_profissional INT NOT NULL,
    FOREIGN KEY (id_profissional) REFERENCES profissional(id)
);



-- Tabela associativa criada para refletir a multiplicidade 1..* da linha Agendamento -> Servico sem alterar a estrutura de catálogo do Serviço.
CREATE TABLE agendamento_servico (
    id_agendamento INT NOT NULL,
    id_servico INT NOT NULL,
    PRIMARY KEY (id_agendamento, id_servico),
    FOREIGN KEY (id_agendamento) REFERENCES agendamento(id) ON DELETE CASCADE,
    FOREIGN KEY (id_servico) REFERENCES servico(id)
);

CREATE TABLE tratamento_servico (
    id_tratamento INT NOT NULL,
    id_servico INT NOT NULL,
    valorFinal FLOAT NOT NULL,
    PRIMARY KEY (id_tratamento, id_servico),
    FOREIGN KEY (id_tratamento) REFERENCES tratamento(id) ON DELETE CASCADE,
    FOREIGN KEY (id_servico) REFERENCES servico(id)
);


CREATE TABLE avaliacao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataAvaliacao DATE NOT NULL,
    queixa TEXT,
    resultado TEXT,
    id_agendamento INT UNIQUE NOT NULL,
    FOREIGN KEY (id_agendamento) REFERENCES agendamento(id)
);
CREATE TABLE Tratamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    data DATE NOT NULL,
    resultado TEXT,
    quantidadeSessoes INT NOT NULL,
    id_paciente INT NOT NULL,
    id_servico INT NOT NULL,
    FOREIGN KEY (id_servico) REFERENCES servico(id),
    FOREIGN KEY (id_paciente) REFERENCES paciente(id)
);

CREATE TABLE atendimento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    horarioInicio DATE NOT NULL,
    horarioFim DATE,
    observacoes TEXT,
    tipo VARCHAR(30) NOT NULL, -- CONSULTA, RETORNO
    id_agendamento INT UNIQUE NOT NULL,
	id_tratamento INT NOT NULL,
	FOREIGN KEY (id_tratamento) REFERENCES Tratamento(id),
    FOREIGN KEY (id_agendamento) REFERENCES agendamento(id)
);


CREATE TABLE tratamento_servico (
    id_tratamento INT NOT NULL,
    id_servico INT NOT NULL,
    PRIMARY KEY (id_tratamento, id_servico),
    FOREIGN KEY (id_tratamento) REFERENCES tratamento(id) ON DELETE CASCADE,
    FOREIGN KEY (id_servico) REFERENCES servico(id)
);


-- 4. TABELAS DE PROGRESSÃO E FINANCEIRO (DEPENDEM DE ATENDIMENTO)
CREATE TABLE progressao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    descricao TEXT,
    id_paciente INT NOT NULL,
    id_atendimento INT NOT NULL,
    FOREIGN KEY (id_paciente) REFERENCES paciente(id),
    FOREIGN KEY (id_atendimento) REFERENCES atendimento(id)
);

CREATE TABLE foto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    caminho VARCHAR(255) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(30) NOT NULL, -- ANTES DEPOIS
    id_progressao INT NOT NULL,
    FOREIGN KEY (id_progressao) REFERENCES progressao(id) ON DELETE CASCADE
);

CREATE TABLE Receita_financeira (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    valor FLOAT NOT NULL,
    pagamento VARCHAR(50) NOT NULL,
    id_atendimento INT NOT NULL,
    FOREIGN KEY (id_atendimento) REFERENCES atendimento(id)
);

-- 5. TABELAS DE RECEITUÁRIO MÉDICO
CREATE TABLE Receita_Medica (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    observacoes TEXT,
    id_atendimento INT UNIQUE NOT NULL,
    FOREIGN KEY (id_atendimento) REFERENCES atendimento(id)
);

CREATE TABLE ItensReceita (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quantidade INT NOT NULL,
    dosagem FLOAT NOT NULL,
    id_receita_medica INT NOT NULL,
    id_medicamento INT NOT NULL,
    FOREIGN KEY (id_receita_medica) REFERENCES Receita_Medica(id) ON DELETE CASCADE,
    FOREIGN KEY (id_medicamento) REFERENCES Medicamentos(id)
);