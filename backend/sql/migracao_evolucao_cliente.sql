-- Aplicar uma única vez no banco existente. Nenhum registro é removido.
-- Torna o atendimento opcional para permitir evoluções criadas diretamente
-- no prontuário e associa novos registros ao profissional responsável.
ALTER TABLE progressao
  MODIFY COLUMN descricao MEDIUMTEXT NULL,
  MODIFY COLUMN id_atendimento INT NULL,
  ADD COLUMN id_profissional INT NULL AFTER id_paciente,
  ADD INDEX idx_progressao_profissional (id_profissional),
  ADD CONSTRAINT fk_progressao_profissional
    FOREIGN KEY (id_profissional) REFERENCES profissional (id)
    ON DELETE RESTRICT;

ALTER TABLE profissional MODIFY id_usuario INT NULL;
