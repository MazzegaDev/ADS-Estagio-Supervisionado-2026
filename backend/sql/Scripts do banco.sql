-- 1. TABELAS BASE (Sem Chaves Estrangeiras)

CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(50) NOT NULL,
    ativo BOOLEAN DEFAULT TRUE
);

CREATE TABLE paciente (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    dataCadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    status BOOLEAN DEFAULT TRUE
);

CREATE TABLE servico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco DECIMAL(10,2) NOT NULL
);

CREATE TABLE produto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    descricao VARCHAR(150) NOT NULL,
    quantidadeEstoque DECIMAL(10,2) NOT NULL DEFAULT 0,
    unidadeMedida VARCHAR(20) NOT NULL
);

CREATE TABLE formaPagamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    descricao VARCHAR(50) NOT NULL
);

-- 2. TABELAS DE DOMÍNIO (Com 1 ou mais Chaves Estrangeiras)

CREATE TABLE profissional (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20),
    status BOOLEAN DEFAULT TRUE,
    usuario_id INT NOT NULL,
    CONSTRAINT fk_profissional_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

CREATE TABLE anamnese (
    id INT AUTO_INCREMENT PRIMARY KEY,
    queixaPrincipal TEXT,
    historicoSaude TEXT,
    paciente_id INT NOT NULL,
    CONSTRAINT fk_anamnese_paciente FOREIGN KEY (paciente_id) REFERENCES paciente(id)
);

CREATE TABLE agendamento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataHora DATETIME NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- Avaliacao, Servico, Retorno
    status VARCHAR(50) NOT NULL, -- Pendente, Confirmado, Finalizado, Cancelado
    observacoes TEXT,
    paciente_id INT NOT NULL,
    profissional_id INT NOT NULL,
    CONSTRAINT fk_agendamento_paciente FOREIGN KEY (paciente_id) REFERENCES paciente(id),
    CONSTRAINT fk_agendamento_profissional FOREIGN KEY (profissional_id) REFERENCES profissional(id)
);

CREATE TABLE avaliacao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataAvaliacao DATETIME NOT NULL,
    objetivos TEXT,
    observacoes TEXT,
    agendamento_id INT NOT NULL,
    CONSTRAINT fk_avaliacao_agendamento FOREIGN KEY (agendamento_id) REFERENCES agendamento(id)
);

CREATE TABLE atendimento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataHoraInicio DATETIME NOT NULL,
    dataHoraFim DATETIME,
    observacoes TEXT,
    agendamento_id INT NOT NULL,
    paciente_id INT NOT NULL,
    profissional_id INT NOT NULL,
    CONSTRAINT fk_atendimento_agendamento FOREIGN KEY (agendamento_id) REFERENCES agendamento(id)

    CONSTRAINT fk_atendimento_paciente FOREIGN KEY (paciente_id) REFERENCES paciente(id)

    CONSTRAINT fk_atendimento_profissional FOREIGN KEY (profissional_id) REFERENCES profissional(id)
);

CREATE TABLE retorno (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataRetorno DATETIME NOT NULL,
    observacoes TEXT,
    atendimento_id INT NOT NULL,
    paciente_id INT NOT NULL,
    
    CONSTRAINT fk_retorno_atendimento FOREIGN KEY (atendimento_id) REFERENCES atendimento(id)
    
    CONSTRAINT fk_retorno_paciente FOREIGN KEY (paciente_id) REFERENCES paciente(id)
    
);

CREATE TABLE progressao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    dataRegistro DATETIME NOT NULL,
    feedback TEXT,
    paciente_id INT NOT NULL,
    atendimento_id INT, -- Pode ser nulo se a foto for tirada fora de uma sessão formal
    CONSTRAINT fk_progressao_paciente FOREIGN KEY (paciente_id) REFERENCES paciente(id),
    CONSTRAINT fk_progressao_atendimento FOREIGN KEY (atendimento_id) REFERENCES atendimento(id)
);

CREATE TABLE foto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    caminhoArquivo VARCHAR(255) NOT NULL,
    tipo VARCHAR(50), -- Antes, Depois
    progressao_id INT NOT NULL,
    CONSTRAINT fk_foto_progressao FOREIGN KEY (progressao_id) REFERENCES progressao(id)
);

CREATE TABLE recebimento (
    id INT AUTO_INCREMENT PRIMARY KEY,
    valorCobrado DECIMAL(10,2) NOT NULL,
    statusPagamento VARCHAR(50) NOT NULL, -- Pendente, Pago
    atendimento_id INT NOT NULL,
    formaPagamento_id INT NOT NULL,
    CONSTRAINT fk_recebimento_atendimento FOREIGN KEY (atendimento_id) REFERENCES atendimento(id),
    CONSTRAINT fk_recebimento_formaPagamento FOREIGN KEY (formaPagamento_id) REFERENCES formaPagamento(id)
);

-- 3. TABELAS ASSOCIATIVAS (Relacionamentos N:N)

CREATE TABLE agendamento_servico (
    agendamento_id INT NOT NULL,
    servico_id INT NOT NULL,
    precoCobrado DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (agendamento_id, servico_id),
    CONSTRAINT fk_as_agendamento FOREIGN KEY (agendamento_id) REFERENCES agendamento(id),
    CONSTRAINT fk_as_servico FOREIGN KEY (servico_id) REFERENCES servico(id)
);

CREATE TABLE atendimento_produto (
    atendimento_id INT NOT NULL,
    produto_id INT NOT NULL,
    quantidadeUtilizada DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (atendimento_id, produto_id),
    CONSTRAINT fk_ap_atendimento FOREIGN KEY (atendimento_id) REFERENCES atendimento(id),
    CONSTRAINT fk_ap_produto FOREIGN KEY (produto_id) REFERENCES produto(id)
);