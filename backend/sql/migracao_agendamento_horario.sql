-- O padrão também cobre inserções feitas por uma versão antiga durante a implantação.
ALTER TABLE agendamento
    ADD COLUMN age_hora TIME NULL DEFAULT '08:00:00';

-- Mantém os agendamentos legados válidos atribuindo um horário padrão.
UPDATE agendamento
SET age_hora = '08:00:00'
WHERE age_hora IS NULL;

-- Exige horário em novas gravações e preserva o padrão para integrações legadas.
ALTER TABLE agendamento
    MODIFY COLUMN age_hora TIME NOT NULL DEFAULT '08:00:00';
