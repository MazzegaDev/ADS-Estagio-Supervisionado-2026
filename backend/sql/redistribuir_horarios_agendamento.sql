-- Faça backup da tabela antes de executar.
-- Mantém o primeiro agendamento de cada horário duplicado e desloca somente
-- os excedentes para horários livres após o último horário ativo do profissional
-- naquele dia, em intervalos de uma hora e pela ordem do id.
-- Cancelados e faltas não entram no cálculo e permanecem inalterados.

CREATE TEMPORARY TABLE agendamento_horarios_corrigidos AS
WITH horarios_conflitantes AS (
    SELECT id_profissional, data, age_hora
    FROM agendamento
    WHERE status NOT IN ('Cancelado', 'Faltou')
    GROUP BY id_profissional, data, age_hora
    HAVING COUNT(*) > 1
),
agendamentos_conflitantes AS (
    SELECT
        a.id,
        a.id_profissional,
        a.data,
        a.age_hora,
        ROW_NUMBER() OVER (
            PARTITION BY a.id_profissional, a.data, a.age_hora
            ORDER BY a.id
        ) AS numero_no_horario
    FROM agendamento a
    INNER JOIN horarios_conflitantes hc
        ON hc.id_profissional = a.id_profissional
       AND hc.data = a.data
       AND hc.age_hora = a.age_hora
    WHERE a.status NOT IN ('Cancelado', 'Faltou')
),
excedentes AS (
    SELECT
        id,
        id_profissional,
        data,
        ROW_NUMBER() OVER (
            PARTITION BY id_profissional, data
            ORDER BY id
        ) AS numero_realocacao
    FROM agendamentos_conflitantes
    WHERE numero_no_horario > 1
),
ultimo_horario AS (
    SELECT id_profissional, data, MAX(age_hora) AS age_hora_max
    FROM agendamento
    WHERE status NOT IN ('Cancelado', 'Faltou')
    GROUP BY id_profissional, data
)
SELECT
    e.id,
    ADDTIME(u.age_hora_max, SEC_TO_TIME(e.numero_realocacao * 3600)) AS nova_hora
FROM excedentes e
INNER JOIN ultimo_horario u
    ON u.id_profissional = e.id_profissional
   AND u.data = e.data;

UPDATE agendamento a
INNER JOIN agendamento_horarios_corrigidos c ON c.id = a.id
SET a.age_hora = c.nova_hora;

DROP TEMPORARY TABLE agendamento_horarios_corrigidos;
