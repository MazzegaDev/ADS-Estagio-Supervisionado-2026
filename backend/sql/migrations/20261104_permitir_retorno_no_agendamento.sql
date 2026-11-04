ALTER TABLE atendimento
  DROP INDEX id_agendamento,
  ADD UNIQUE INDEX id_agendamento_tipo (id_agendamento, tipo);
