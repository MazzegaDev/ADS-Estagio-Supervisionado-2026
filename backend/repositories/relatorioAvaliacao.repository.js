import Database from "../database/db.js";

export default class RelatorioAvaliacaoRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#criarFiltros({
		dataInicio = "",
		dataFim = "",
		id_profissional = "",
		paciente = "",
	} = {}) {
		const filtros = [];
		const valores = [];

		if (dataInicio) {
			filtros.push("av.dataAvaliacao >= ?");
			valores.push(dataInicio);
		}

		if (dataFim) {
			filtros.push("av.dataAvaliacao <= ?");
			valores.push(dataFim);
		}

		if (id_profissional) {
			filtros.push("ag.id_profissional = ?");
			valores.push(id_profissional);
		}

		if (paciente) {
			const cpfPesquisado = paciente.replace(/\D/g, "");
			if (cpfPesquisado) {
				filtros.push(`(
					pac.nome LIKE ?
					OR REPLACE(REPLACE(REPLACE(pac.cpf, '.', ''), '-', ''), ' ', '') LIKE ?
				)`);
				valores.push(`%${paciente}%`, `%${cpfPesquisado}%`);
			} else {
				filtros.push("pac.nome LIKE ?");
				valores.push(`%${paciente}%`);
			}
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	async gerarEstatisticas(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const fromWhere = `
			FROM avaliacao av
			JOIN agendamento ag ON ag.id = av.id_agendamento
			LEFT JOIN paciente pac ON pac.id = ag.id_paciente
			LEFT JOIN profissional prof ON prof.id = ag.id_profissional
			${consulta.where}
		`;
		const [resultados, destaques] = await Promise.all([
			this.#banco.ExecutaComando(
				`
					SELECT
						COUNT(*) AS totalAvaliacoes,
						COUNT(DISTINCT pac.id) AS pacientesUnicos,
						MIN(av.dataAvaliacao) AS primeiraData,
						MAX(av.dataAvaliacao) AS ultimaData
					${fromWhere}
				`,
				consulta.valores,
			),
			this.#banco.ExecutaComando(
				`
					SELECT
						COALESCE(prof.nome, 'Não informado') AS profissional,
						COUNT(*) AS quantidade
					${fromWhere}
					GROUP BY prof.id, prof.nome
					ORDER BY quantidade DESC, profissional ASC
					LIMIT 1
				`,
				consulta.valores,
			),
		]);
		const [resultado] = resultados;
		const [destaque] = destaques;
		const totalAvaliacoes = Number(resultado?.totalAvaliacoes ?? 0);
		const dataInicio = filtros.dataInicio || formatarDataBanco(resultado?.primeiraData);
		const dataFim = filtros.dataFim || formatarDataBanco(resultado?.ultimaData);
		const diasNoPeriodo = totalAvaliacoes > 0
			? calcularDiasInclusivos(dataInicio, dataFim)
			: 0;

		return {
			totalAvaliacoes,
			pacientesUnicos: Number(resultado?.pacientesUnicos ?? 0),
			mediaDiaria: diasNoPeriodo ? Number((totalAvaliacoes / diasNoPeriodo).toFixed(2)) : 0,
			profissionalDestaque: destaque
				? {
					nome: destaque.profissional,
					quantidade: Number(destaque.quantidade ?? 0),
				}
				: null,
		};
	}

	async gerarGraficos(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const agrupamento = intervaloEmDias(filtros.dataInicio, filtros.dataFim) <= 45
			? "diario"
			: "semanal";
		const consultaPeriodo = agrupamento === "diario"
			? `
				SELECT
					DATE_FORMAT(av.dataAvaliacao, '%Y-%m-%d') AS dataRef,
					DATE_FORMAT(av.dataAvaliacao, '%d/%m') AS periodo,
					COUNT(*) AS quantidade
				FROM avaliacao av
				JOIN agendamento ag ON ag.id = av.id_agendamento
				LEFT JOIN paciente pac ON pac.id = ag.id_paciente
				LEFT JOIN profissional prof ON prof.id = ag.id_profissional
				${consulta.where}
				GROUP BY av.dataAvaliacao
				ORDER BY av.dataAvaliacao ASC
			`
			: `
				SELECT
					DATE_FORMAT(
						DATE_SUB(av.dataAvaliacao, INTERVAL WEEKDAY(av.dataAvaliacao) DAY),
						'%Y-%m-%d'
					) AS dataRef,
					DATE_FORMAT(MIN(av.dataAvaliacao), '%d/%m') AS periodo,
					COUNT(*) AS quantidade
				FROM avaliacao av
				JOIN agendamento ag ON ag.id = av.id_agendamento
				LEFT JOIN paciente pac ON pac.id = ag.id_paciente
				LEFT JOIN profissional prof ON prof.id = ag.id_profissional
				${consulta.where}
				GROUP BY DATE_FORMAT(
					DATE_SUB(av.dataAvaliacao, INTERVAL WEEKDAY(av.dataAvaliacao) DAY),
					'%Y-%m-%d'
				)
				ORDER BY MIN(av.dataAvaliacao) ASC
			`;
		const consultaProfissionais = `
			SELECT
				COALESCE(prof.nome, 'Não informado') AS profissional,
				COUNT(*) AS quantidade
			FROM avaliacao av
			JOIN agendamento ag ON ag.id = av.id_agendamento
			LEFT JOIN paciente pac ON pac.id = ag.id_paciente
			LEFT JOIN profissional prof ON prof.id = ag.id_profissional
			${consulta.where}
			GROUP BY prof.id, prof.nome
			ORDER BY quantidade DESC, profissional ASC
		`;
		const [volumePorPeriodo, porProfissional] = await Promise.all([
			this.#banco.ExecutaComando(consultaPeriodo, consulta.valores),
			this.#banco.ExecutaComando(consultaProfissionais, consulta.valores),
		]);

		return {
			agrupamento,
			volumePorPeriodo: volumePorPeriodo.map((linha) => ({
				dataRef: formatarDataBanco(linha.dataRef),
				periodo: linha.periodo,
				quantidade: Number(linha.quantidade ?? 0),
			})),
			porProfissional: porProfissional.map((linha) => ({
				profissional: linha.profissional,
				quantidade: Number(linha.quantidade ?? 0),
			})),
		};
	}

	async gerarListaDetalhada(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		return await this.#banco.ExecutaComando(
			`
				SELECT
					av.id AS avaliacao_id,
					DATE_FORMAT(av.dataAvaliacao, '%Y-%m-%d') AS dataAvaliacao,
					av.queixa,
					av.resultado,
					ag.status,
					ag.observacao,
					pac.nome AS paciente_nome,
					pac.cpf AS paciente_cpf,
					prof.nome AS profissional_nome
				FROM avaliacao av
				JOIN agendamento ag ON ag.id = av.id_agendamento
				LEFT JOIN paciente pac ON pac.id = ag.id_paciente
				LEFT JOIN profissional prof ON prof.id = ag.id_profissional
				${consulta.where}
				ORDER BY av.dataAvaliacao DESC, av.id DESC
			`,
			consulta.valores,
		);
	}
}

function formatarDataBanco(valor) {
	if (!valor) return "";
	if (valor instanceof Date) {
		return [
			valor.getFullYear(),
			String(valor.getMonth() + 1).padStart(2, "0"),
			String(valor.getDate()).padStart(2, "0"),
		].join("-");
	}
	return String(valor).slice(0, 10);
}

function calcularDiasInclusivos(dataInicio, dataFim) {
	if (!dataInicio || !dataFim) return 0;
	const inicio = new Date(`${dataInicio}T00:00:00.000Z`);
	const fim = new Date(`${dataFim}T00:00:00.000Z`);
	return Math.floor((fim - inicio) / 86_400_000) + 1;
}

function intervaloEmDias(dataInicio, dataFim) {
	if (!dataInicio || !dataFim) return Number.POSITIVE_INFINITY;
	const inicio = new Date(`${dataInicio}T00:00:00.000Z`);
	const fim = new Date(`${dataFim}T00:00:00.000Z`);
	return Math.floor((fim - inicio) / 86_400_000);
}
