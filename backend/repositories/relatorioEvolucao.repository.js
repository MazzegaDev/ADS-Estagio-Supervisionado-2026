import Database from "../database/db.js";

export default class RelatorioEvolucaoRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#criarFiltros({
		dataInicio = "",
		dataFim = "",
		id_profissional = "",
		paciente = "",
		comFotos = "todos",
	} = {}) {
		const filtros = [];
		const valores = [];

		if (dataInicio) {
			filtros.push("pg.data >= ?");
			valores.push(dataInicio);
		}

		if (dataFim) {
			filtros.push("pg.data <= ?");
			valores.push(dataFim);
		}

		if (id_profissional) {
			filtros.push("pg.id_profissional = ?");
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

		if (comFotos === "com_fotos") {
			filtros.push("COALESCE(fotos.total_fotos, 0) > 0");
		} else if (comFotos === "sem_fotos") {
			filtros.push("COALESCE(fotos.total_fotos, 0) = 0");
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	#joinFotos() {
		return `
			LEFT JOIN (
				SELECT
					id_progressao,
					COUNT(*) AS total_fotos,
					SUM(CASE WHEN UPPER(tipo) = 'ANTES' THEN 1 ELSE 0 END) AS fotos_antes,
					SUM(CASE WHEN UPPER(tipo) = 'DEPOIS' THEN 1 ELSE 0 END) AS fotos_depois
				FROM foto
				GROUP BY id_progressao
			) fotos ON fotos.id_progressao = pg.id
		`;
	}

	#consultaBase() {
		return `
			FROM progressao pg
			JOIN paciente pac ON pac.id = pg.id_paciente
			LEFT JOIN profissional prof ON prof.id = pg.id_profissional
			${this.#joinFotos()}
		`;
	}

	async gerarEstatisticas(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const [resultado] = await this.#banco.ExecutaComando(
			`
				SELECT
					COUNT(*) AS totalEvolucoes,
					COUNT(DISTINCT pg.id_paciente) AS pacientesUnicos,
					SUM(CASE WHEN COALESCE(fotos.total_fotos, 0) > 0 THEN 1 ELSE 0 END) AS evolucoesComFotos,
					COALESCE(SUM(fotos.total_fotos), 0) AS totalFotos,
					COALESCE(SUM(fotos.fotos_antes), 0) AS totalFotosAntes,
					COALESCE(SUM(fotos.fotos_depois), 0) AS totalFotosDepois
				${this.#consultaBase()}
				${consulta.where}
			`,
			consulta.valores,
		);
		const totalEvolucoes = Number(resultado?.totalEvolucoes ?? 0);
		const pacientesUnicos = Number(resultado?.pacientesUnicos ?? 0);
		const evolucoesComFotos = Number(resultado?.evolucoesComFotos ?? 0);

		return {
			totalEvolucoes,
			pacientesUnicos,
			mediaPorPaciente: pacientesUnicos
				? Number((totalEvolucoes / pacientesUnicos).toFixed(2))
				: 0,
			taxaDocumentacaoFotografica: totalEvolucoes
				? Number(((evolucoesComFotos / totalEvolucoes) * 100).toFixed(2))
				: 0,
			totalFotos: Number(resultado?.totalFotos ?? 0),
			totalFotosAntes: Number(resultado?.totalFotosAntes ?? 0),
			totalFotosDepois: Number(resultado?.totalFotosDepois ?? 0),
		};
	}

	async gerarGraficos(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const consultaPeriodo = `
			SELECT
				DATE_FORMAT(pg.data, '%Y-%m-%d') AS dataRef,
				COUNT(*) AS quantidade
			${this.#consultaBase()}
			${consulta.where}
			GROUP BY pg.data
			ORDER BY pg.data ASC
		`;
		const consultaProfissionais = `
			SELECT
				COALESCE(prof.nome, 'Não informado') AS profissional,
				COUNT(*) AS total,
				SUM(CASE WHEN COALESCE(fotos.total_fotos, 0) > 0 THEN 1 ELSE 0 END) AS comFotos,
				SUM(CASE WHEN COALESCE(fotos.total_fotos, 0) = 0 THEN 1 ELSE 0 END) AS semFotos
			${this.#consultaBase()}
			${consulta.where}
			GROUP BY prof.id, prof.nome
			ORDER BY total DESC, profissional ASC
		`;
		const [linhasPeriodo, linhasProfissionais] = await Promise.all([
			this.#banco.ExecutaComando(consultaPeriodo, consulta.valores),
			this.#banco.ExecutaComando(consultaProfissionais, consulta.valores),
		]);
		const periodoDiario = linhasPeriodo.map((linha) => ({
			dataRef: formatarDataBanco(linha.dataRef),
			quantidade: Number(linha.quantidade ?? 0),
		}));
		const dataInicio = filtros.dataInicio || periodoDiario[0]?.dataRef || "";
		const dataFim = filtros.dataFim || periodoDiario.at(-1)?.dataRef || "";
		const agrupamento = intervaloEmDias(dataInicio, dataFim) <= 45 ? "diario" : "semanal";

		return {
			agrupamento,
			volumePorPeriodo: agrupamento === "diario"
				? periodoDiario.map((linha) => ({
					...linha,
					periodo: formatarRotuloData(linha.dataRef),
				}))
				: agruparPorSemana(periodoDiario),
			porProfissional: linhasProfissionais.map((linha) => ({
				profissional: linha.profissional,
				total: Number(linha.total ?? 0),
				comFotos: Number(linha.comFotos ?? 0),
				semFotos: Number(linha.semFotos ?? 0),
			})),
		};
	}

	async gerarListaDetalhada(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		return await this.#banco.ExecutaComando(
			`
				SELECT
					pg.id AS evolucao_id,
					DATE_FORMAT(pg.data, '%Y-%m-%d') AS data,
					pg.descricao,
					pac.id AS paciente_id,
					pac.nome AS paciente_nome,
					pac.cpf AS paciente_cpf,
					prof.nome AS profissional_nome,
					COALESCE(fotos.total_fotos, 0) AS total_fotos,
					COALESCE(fotos.fotos_antes, 0) AS fotos_antes,
					COALESCE(fotos.fotos_depois, 0) AS fotos_depois
				${this.#consultaBase()}
				${consulta.where}
				ORDER BY pg.data DESC, pg.id DESC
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

function intervaloEmDias(dataInicio, dataFim) {
	if (!dataInicio || !dataFim) return Number.POSITIVE_INFINITY;
	const inicio = new Date(`${dataInicio}T00:00:00.000Z`);
	const fim = new Date(`${dataFim}T00:00:00.000Z`);
	return Math.floor((fim - inicio) / 86_400_000);
}

function agruparPorSemana(linhas) {
	const semanas = new Map();
	for (const linha of linhas) {
		const data = new Date(`${linha.dataRef}T00:00:00.000Z`);
		const diaSemana = data.getUTCDay();
		data.setUTCDate(data.getUTCDate() + (diaSemana === 0 ? -6 : 1 - diaSemana));
		const dataRef = data.toISOString().slice(0, 10);
		semanas.set(dataRef, (semanas.get(dataRef) ?? 0) + linha.quantidade);
	}
	return [...semanas.entries()]
		.sort(([dataA], [dataB]) => dataA.localeCompare(dataB))
		.map(([dataRef, quantidade]) => ({
			dataRef,
			periodo: formatarRotuloData(dataRef),
			quantidade,
		}));
}

function formatarRotuloData(data) {
	const [, mes, dia] = data.split("-");
	return `${dia}/${mes}`;
}
