import Database from "../database/db.js";

export default class RelatorioAgendamentoRepository {
    #banco;

    set banco(db) {
        this.#banco = db;
    }

    constructor(banco = new Database()) {
        this.#banco = banco;
    }

    #criarFiltros({ dataInicio = "", dataFim = "", status = "", idProfissional = "" } = {}) {
        const filtros = [];
        const valores = [];
        const statusNormalizado = String(status)
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");

        if (dataInicio) {
            filtros.push("a.data >= ?");
            valores.push(dataInicio);
        }

        if (dataFim) {
            filtros.push("a.data <= ?");
            valores.push(dataFim);
        }

        if (idProfissional) {
            filtros.push("a.id_profissional = ?");
            valores.push(idProfissional);
        }

        if (statusNormalizado === "pendente") {
            filtros.push("((a.status = ? AND a.data < CURDATE()) OR a.status = ?)");
            valores.push("Agendado", "Pendente");
        } else if (statusNormalizado === "concluido" || statusNormalizado === "finalizado") {
            filtros.push("a.status IN (?, ?, ?)");
            valores.push("Concluído", "Concluido", "Finalizado");
        } else if (statusNormalizado) {
            const statusBanco = {
                agendado: "Agendado",
                cancelado: "Cancelado",
                faltou: "Faltou"
            }[statusNormalizado];

            if (statusBanco) {
                filtros.push("a.status = ?");
                valores.push(statusBanco);
            }
        }

        return {
            where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
            valores
        };
    }

    async gerarEstatisticasAgendamentos(filtros = {}) {
        const consulta = this.#criarFiltros(filtros);
        const sql = `
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN a.status = 'Agendado' AND a.data >= CURDATE() THEN 1 ELSE 0 END) AS agendados,
                SUM(CASE WHEN a.status IN ('Concluído', 'Concluido', 'Finalizado') THEN 1 ELSE 0 END) AS concluidos,
                SUM(CASE WHEN a.status = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados,
                SUM(CASE WHEN a.status = 'Faltou' THEN 1 ELSE 0 END) AS faltas,
                SUM(CASE
                    WHEN (a.status = 'Agendado' AND a.data < CURDATE()) OR a.status = 'Pendente'
                    THEN 1 ELSE 0
                END) AS pendentes
            FROM agendamento a
            ${consulta.where}
        `;
        const [resultado] = await this.#banco.ExecutaComando(sql, consulta.valores);

        return {
            total: Number(resultado?.total ?? 0),
            agendados: Number(resultado?.agendados ?? 0),
            concluidos: Number(resultado?.concluidos ?? 0),
            cancelados: Number(resultado?.cancelados ?? 0),
            faltas: Number(resultado?.faltas ?? 0),
            pendentes: Number(resultado?.pendentes ?? 0)
        };
    }

    async gerarListaAgendamentos(filtros = {}) {
        const consulta = this.#criarFiltros(filtros);
        const sql = `
            SELECT
                a.id AS age_id,
                a.data AS age_data,
                a.age_hora AS age_hora,
                a.status AS age_status,
                a.observacao AS age_observacao,
                a.id_profissional AS age_id_profissional,
                a.id_paciente AS age_id_paciente,
                p.nome AS paciente_nome,
                prof.nome AS profissional_nome,
                GROUP_CONCAT(DISTINCT s.nome ORDER BY s.nome SEPARATOR ', ') AS servicos_nomes
            FROM agendamento a
            LEFT JOIN paciente p ON a.id_paciente = p.id
            LEFT JOIN profissional prof ON a.id_profissional = prof.id
            LEFT JOIN agendamento_servico ags ON a.id = ags.id_agendamento
            LEFT JOIN servico s ON ags.id_servico = s.id
            ${consulta.where}
            GROUP BY
                a.id,
                a.data,
                a.age_hora,
                a.status,
                a.observacao,
                a.id_profissional,
                a.id_paciente,
                p.nome,
                prof.nome
            ORDER BY a.data DESC, a.age_hora DESC
        `;
        return await this.#banco.ExecutaComando(sql, consulta.valores);
    }
}
