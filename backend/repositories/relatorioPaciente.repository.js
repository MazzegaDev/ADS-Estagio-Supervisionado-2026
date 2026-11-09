import Database from "../database/db.js";

export default class RelatorioPacienteRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#criarConsultaAgrupada({
		dataCadastroInicio = "",
		dataCadastroFim = "",
		status = "",
		buscaTextual = "",
	} = {}) {
		const filtrosWhere = [];
		const valoresWhere = [];
		const filtrosHaving = [];
		const valoresHaving = [];

		if (buscaTextual) {
			const termo = buscaTextual.replace(/[\\%_]/g, "\\$&");
			filtrosWhere.push("(p.nome LIKE ? OR p.cpf LIKE ?)");
			valoresWhere.push(`%${termo}%`, `%${termo}%`);
		}

		if (dataCadastroInicio) {
			filtrosHaving.push("MIN(a.data) >= ?");
			valoresHaving.push(dataCadastroInicio);
		}

		if (dataCadastroFim) {
			filtrosHaving.push("MIN(a.data) <= ?");
			valoresHaving.push(dataCadastroFim);
		}

		if (status) {
			filtrosHaving.push(`
				CASE
					WHEN MAX(a.data) >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) THEN 'Ativo'
					ELSE 'Inativo'
				END = ?
			`);
			valoresHaving.push(status);
		}

		const where = filtrosWhere.length ? `WHERE ${filtrosWhere.join(" AND ")}` : "";
		const having = filtrosHaving.length ? `HAVING ${filtrosHaving.join(" AND ")}` : "";
		return {
			sql: `
				SELECT
					p.id AS paciente_id,
					p.nome AS nome,
					p.cpf AS cpf,
					p.telefone AS telefone,
					MIN(a.data) AS dataCadastro,
					CASE
						WHEN MAX(a.data) >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) THEN 'Ativo'
						ELSE 'Inativo'
					END AS status
				FROM paciente p
				LEFT JOIN agendamento a ON a.id_paciente = p.id
				${where}
				GROUP BY p.id
				${having}
			`,
			valores: [...valoresWhere, ...valoresHaving],
		};
	}

	async gerarEstatisticas(filtros = {}) {
		const consulta = this.#criarConsultaAgrupada(filtros);
		const sql = `
			SELECT
				COUNT(*) AS totalPacientes,
				COALESCE(SUM(pacientes.dataCadastro IS NOT NULL), 0) AS novosPacientes,
				COALESCE(SUM(pacientes.status = 'Ativo'), 0) AS ativos,
				COALESCE(SUM(pacientes.status = 'Inativo'), 0) AS inativos
			FROM (${consulta.sql}) pacientes
		`;
		const [resultado] = await this.#banco.ExecutaComando(sql, consulta.valores);

		return {
			totalPacientes: Number(resultado?.totalPacientes ?? 0),
			novosPacientes: Number(resultado?.novosPacientes ?? 0),
			ativos: Number(resultado?.ativos ?? 0),
			inativos: Number(resultado?.inativos ?? 0),
		};
	}

	async gerarDadosGrafico(filtros = {}) {
		const consulta = this.#criarConsultaAgrupada(filtros);
		const usarAgrupamentoDiario = Boolean(
			filtros.dataCadastroInicio
			&& filtros.dataCadastroFim
			&& (new Date(`${filtros.dataCadastroFim}T00:00:00Z`)
				- new Date(`${filtros.dataCadastroInicio}T00:00:00Z`)) <= 45 * 24 * 60 * 60 * 1000,
		);
		const formatoPeriodo = usarAgrupamentoDiario ? "%d/%m/%Y" : "%m/%Y";
		const formatoOrdenacao = usarAgrupamentoDiario ? "%Y-%m-%d" : "%Y-%m";
		const sql = `
			SELECT
				DATE_FORMAT(MIN(pacientes.dataCadastro), '${formatoPeriodo}') AS periodo,
				COUNT(*) AS quantidade
			FROM (${consulta.sql}) pacientes
			WHERE pacientes.dataCadastro IS NOT NULL
			GROUP BY DATE_FORMAT(pacientes.dataCadastro, '${formatoOrdenacao}')
			ORDER BY MIN(pacientes.dataCadastro) ASC
		`;
		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);

		return linhas.map((linha) => ({
			periodo: linha.periodo,
			quantidade: Number(linha.quantidade ?? 0),
		}));
	}

	async gerarListaDetalhada(filtros = {}) {
		const consulta = this.#criarConsultaAgrupada(filtros);
		const sql = `
			SELECT
				paciente_id,
				nome,
				cpf,
				telefone,
				dataCadastro,
				status
			FROM (${consulta.sql}) pacientes
			ORDER BY dataCadastro DESC, paciente_id DESC
		`;
		return this.#banco.ExecutaComando(sql, consulta.valores);
	}
}
