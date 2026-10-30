import Database from "../database/db.js";

export default class RelatorioAtendimentoRepository {
	#banco;

	constructor(banco = new Database()) {
		this.#banco = banco;
	}

	#normalizarTexto(texto) {
		return String(texto || "")
			.trim()
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase();
	}

	#criarFiltros({ dataInicio = "", dataFim = "", idPaciente = "", idTratamento = "", status = "" } = {}) {
		const filtros = [];
		const valores = [];
		const statusNormalizado = this.#normalizarTexto(status);

		if (dataInicio) {
			filtros.push("a.data >= ?");
			valores.push(dataInicio);
		}

		if (dataFim) {
			filtros.push("a.data <= ?");
			valores.push(dataFim);
		}

		if (idPaciente) {
			filtros.push("p.id = ?");
			valores.push(idPaciente);
		}

		if (idTratamento) {
			filtros.push("t.id = ?");
			valores.push(idTratamento);
		}

		if (statusNormalizado === "cancelado") {
			filtros.push("(a.status = 'Cancelado' OR ag.status = 'Cancelado')");
		} else if (statusNormalizado === "concluido") {
			filtros.push("NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND a.status = 'Concluido'");
		} else if (statusNormalizado === "iniciado" || statusNormalizado === "em andamento") {
			filtros.push("NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND a.status = 'Iniciado'");
		} else if (statusNormalizado === "nao iniciado") {
			filtros.push("NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND (a.status = 'Não iniciado' OR a.status IS NULL)");
		}

		return {
			where: filtros.length ? `WHERE ${filtros.join(" AND ")}` : "",
			valores,
		};
	}

	async obterIndicadores(filtros = {}) {
		const consulta = this.#criarFiltros(filtros);
		const sql = `
			SELECT
				COUNT(*) AS total,
				SUM(CASE WHEN (a.status = 'Cancelado' OR ag.status = 'Cancelado') THEN 1 ELSE 0 END) AS cancelados,
				SUM(CASE WHEN NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND a.status = 'Concluido' THEN 1 ELSE 0 END) AS concluidos,
				SUM(CASE WHEN NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND a.status = 'Iniciado' THEN 1 ELSE 0 END) AS em_andamento,
				SUM(CASE WHEN NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND (a.status = 'Não iniciado' OR a.status IS NULL) THEN 1 ELSE 0 END) AS nao_iniciados
			FROM atendimento a
			INNER JOIN agendamento ag ON a.id_agendamento = ag.id
			INNER JOIN Tratamento t ON a.id_tratamento = t.id
			INNER JOIN paciente p ON t.id_paciente = p.id
			LEFT JOIN profissional pro ON ag.id_profissional = pro.id
			${consulta.where}
		`;

		const [resultado] = await this.#banco.ExecutaComando(sql, consulta.valores);

		return {
			total: Number(resultado?.total ?? 0),
			concluidos: Number(resultado?.concluidos ?? 0),
			emAndamento: Number(resultado?.em_andamento ?? 0),
			naoIniciados: Number(resultado?.nao_iniciados ?? 0),
			cancelados: Number(resultado?.cancelados ?? 0),
		};
	}

	async obterGraficoConcluidos(filtros = {}) {
		const consultaFiltros = this.#criarFiltros(filtros);
		const clausulaConcluidos = "NOT (a.status = 'Cancelado' OR ag.status = 'Cancelado') AND a.status = 'Concluido'";
		const whereFinal = consultaFiltros.where
			? `${consultaFiltros.where} AND ${clausulaConcluidos}`
			: `WHERE ${clausulaConcluidos}`;

		const sql = `
			SELECT
				DATE_FORMAT(a.data, '%Y-%m-%d') AS data_item,
				COUNT(*) AS total
			FROM atendimento a
			INNER JOIN agendamento ag ON a.id_agendamento = ag.id
			INNER JOIN Tratamento t ON a.id_tratamento = t.id
			INNER JOIN paciente p ON t.id_paciente = p.id
			LEFT JOIN profissional pro ON ag.id_profissional = pro.id
			${whereFinal}
			GROUP BY DATE_FORMAT(a.data, '%Y-%m-%d')
			ORDER BY data_item ASC
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consultaFiltros.valores);
		const mapaTotais = new Map();
		for (const linha of linhas) {
			mapaTotais.set(linha.data_item, Number(linha.total ?? 0));
		}

		// Determina o intervalo do gráfico
		let inicioStr = filtros.dataInicio || "";
		let fimStr = filtros.dataFim || "";

		if (!inicioStr || !fimStr) {
			if (linhas.length > 0) {
				inicioStr = inicioStr || linhas[0].data_item;
				fimStr = fimStr || linhas[linhas.length - 1].data_item;
			} else {
				const hoje = new Date().toISOString().slice(0, 10);
				inicioStr = inicioStr || hoje;
				fimStr = fimStr || hoje;
			}
		}

		const dataInicioObj = new Date(`${inicioStr}T00:00:00Z`);
		const dataFimObj = new Date(`${fimStr}T00:00:00Z`);
		const diffDias = Math.max(0, Math.round((dataFimObj.getTime() - dataInicioObj.getTime()) / (1000 * 60 * 60 * 24)));

		const resultadoGrafico = [];

		if (diffDias <= 45) {
			// Agrupamento diário
			const atual = new Date(dataInicioObj.getTime());
			while (atual <= dataFimObj) {
				const chave = atual.toISOString().slice(0, 10);
				const [ano, mes, dia] = chave.split("-");
				resultadoGrafico.push({
					periodo: chave,
					rotulo: `${dia}/${mes}`,
					rotuloCompleto: `${dia}/${mes}/${ano}`,
					total: mapaTotais.get(chave) || 0,
				});
				atual.setUTCDate(atual.getUTCDate() + 1);
			}
		} else if (diffDias <= 180) {
			// Agrupamento semanal
			const mapaSemanas = new Map();
			for (const [chaveData, total] of mapaTotais.entries()) {
				const dt = new Date(`${chaveData}T00:00:00Z`);
				// Início da semana (Segunda-feira)
				const diaSemana = dt.getUTCDay();
				const diffSegunda = diaSemana === 0 ? -6 : 1 - diaSemana;
				const inicioSemana = new Date(dt.getTime());
				inicioSemana.setUTCDate(dt.getUTCDate() + diffSegunda);
				const chaveSemana = inicioSemana.toISOString().slice(0, 10);
				mapaSemanas.set(chaveSemana, (mapaSemanas.get(chaveSemana) || 0) + total);
			}

			const atual = new Date(dataInicioObj.getTime());
			const diaSemana = atual.getUTCDay();
			const diffSegunda = diaSemana === 0 ? -6 : 1 - diaSemana;
			atual.setUTCDate(atual.getUTCDate() + diffSegunda);

			while (atual <= dataFimObj) {
				const chave = atual.toISOString().slice(0, 10);
				const fimSemana = new Date(atual.getTime());
				fimSemana.setUTCDate(atual.getUTCDate() + 6);
				const [anoI, mesI, diaI] = chave.split("-");
				const [anoF, mesF, diaF] = fimSemana.toISOString().slice(0, 10).split("-");

				resultadoGrafico.push({
					periodo: chave,
					rotulo: `${diaI}/${mesI}`,
					rotuloCompleto: `Semana ${diaI}/${mesI} a ${diaF}/${mesF}`,
					total: mapaSemanas.get(chave) || 0,
				});
				atual.setUTCDate(atual.getUTCDate() + 7);
			}
		} else {
			// Agrupamento mensal
			const mapaMeses = new Map();
			for (const [chaveData, total] of mapaTotais.entries()) {
				const chaveMes = chaveData.slice(0, 7); // AAAA-MM
				mapaMeses.set(chaveMes, (mapaMeses.get(chaveMes) || 0) + total);
			}

			const anoInicio = dataInicioObj.getUTCFullYear();
			const mesInicio = dataInicioObj.getUTCMonth();
			const anoFim = dataFimObj.getUTCFullYear();
			const mesFim = dataFimObj.getUTCMonth();

			const mesesNomes = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

			let curAno = anoInicio;
			let curMes = mesInicio;
			while (curAno < anoFim || (curAno === anoFim && curMes <= mesFim)) {
				const chaveMes = `${curAno}-${String(curMes + 1).padStart(2, "0")}`;
				resultadoGrafico.push({
					periodo: chaveMes,
					rotulo: `${mesesNomes[curMes]}/${String(curAno).slice(-2)}`,
					rotuloCompleto: `${mesesNomes[curMes]} de ${curAno}`,
					total: mapaMeses.get(chaveMes) || 0,
				});

				curMes++;
				if (curMes > 11) {
					curMes = 0;
					curAno++;
				}
			}
		}

		return resultadoGrafico;
	}

	#obterClausulaOrdenacao(ordenarPor = "data", ordem = "desc") {
		const direcao = String(ordem).toLowerCase() === "asc" ? "ASC" : "DESC";
		const camposPermitidos = {
			id: `a.id ${direcao}`,
			data: `ag.data ${direcao}, ag.age_hora ${direcao}, a.id ${direcao}`,
			paciente: `p.nome ${direcao}, ag.data DESC, ag.age_hora DESC`,
			tratamento: `t.nome ${direcao}, ag.data DESC, ag.age_hora DESC`,
			status: `status_apresentado ${direcao}, ag.data DESC, ag.age_hora DESC`,
		};

		return camposPermitidos[ordenarPor] || `ag.data DESC, ag.age_hora DESC, a.id DESC`;
	}

	async obterAtendimentosPaginados(filtros = {}, { pagina = 1, limite = 10, ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const paginaInt = Math.max(1, parseInt(pagina, 10) || 1);
		const limiteInt = Math.max(1, Math.min(100, parseInt(limite, 10) || 10));
		const offsetInt = (paginaInt - 1) * limiteInt;
		const ordenacaoSql = this.#obterClausulaOrdenacao(ordenarPor, ordem);

		const sql = `
			SELECT
				a.id AS ate_id,
				DATE_FORMAT(a.data, '%Y-%m-%d') AS ate_data,
				TIME_FORMAT(a.horarioInicio, '%H:%i') AS ate_horarioInicio,
				TIME_FORMAT(a.horarioFim, '%H:%i') AS ate_horarioFim,
				a.observacoes AS ate_observacoes,
				a.tipo AS ate_tipo,
				a.status AS ate_status_banco,
				CASE
					WHEN (a.status = 'Cancelado' OR ag.status = 'Cancelado') THEN 'Cancelado'
					WHEN a.status = 'Concluido' THEN 'Concluído'
					WHEN a.status = 'Iniciado' THEN 'Em andamento'
					ELSE 'Não iniciado'
				END AS status_apresentado,

				p.id AS pac_id,
				p.nome AS pac_nome,
				p.cpf AS pac_cpf,
				p.telefone AS pac_telefone,

				t.id AS tra_id,
				t.nome AS tra_nome,
				t.quantidadeSessoes AS tra_quantidadeSessoes,
				t.valorTotal AS tra_valorTotal,

				pro.id AS pro_id,
				pro.nome AS pro_nome,

				ag.id AS age_id,
				ag.data AS age_data,
				ag.age_hora AS age_hora,
				ag.status AS age_status,

				av.id AS ava_id,
				av.dataAvaliacao AS ava_dataAvaliacao
			FROM atendimento a
			INNER JOIN agendamento ag ON a.id_agendamento = ag.id
			INNER JOIN Tratamento t ON a.id_tratamento = t.id
			INNER JOIN paciente p ON t.id_paciente = p.id
			LEFT JOIN profissional pro ON ag.id_profissional = pro.id
			LEFT JOIN avaliacao av ON a.id_avaliacao = av.id
			${consulta.where}
			ORDER BY ${ordenacaoSql}
			LIMIT ${limiteInt} OFFSET ${offsetInt}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => this.#mapearLinhaAtendimento(linha));
	}

	async obterTodosAtendimentos(filtros = {}, { ordenarPor = "data", ordem = "desc" } = {}) {
		const consulta = this.#criarFiltros(filtros);
		const ordenacaoSql = this.#obterClausulaOrdenacao(ordenarPor, ordem);

		const sql = `
			SELECT
				a.id AS ate_id,
				DATE_FORMAT(a.data, '%Y-%m-%d') AS ate_data,
				TIME_FORMAT(a.horarioInicio, '%H:%i') AS ate_horarioInicio,
				TIME_FORMAT(a.horarioFim, '%H:%i') AS ate_horarioFim,
				a.observacoes AS ate_observacoes,
				a.tipo AS ate_tipo,
				a.status AS ate_status_banco,
				CASE
					WHEN (a.status = 'Cancelado' OR ag.status = 'Cancelado') THEN 'Cancelado'
					WHEN a.status = 'Concluido' THEN 'Concluído'
					WHEN a.status = 'Iniciado' THEN 'Em andamento'
					ELSE 'Não iniciado'
				END AS status_apresentado,

				p.id AS pac_id,
				p.nome AS pac_nome,
				p.cpf AS pac_cpf,
				p.telefone AS pac_telefone,

				t.id AS tra_id,
				t.nome AS tra_nome,
				t.quantidadeSessoes AS tra_quantidadeSessoes,
				t.valorTotal AS tra_valorTotal,

				pro.id AS pro_id,
				pro.nome AS pro_nome,

				ag.id AS age_id,
				ag.data AS age_data,
				ag.age_hora AS age_hora,
				ag.status AS age_status,

				av.id AS ava_id,
				av.dataAvaliacao AS ava_dataAvaliacao
			FROM atendimento a
			INNER JOIN agendamento ag ON a.id_agendamento = ag.id
			INNER JOIN Tratamento t ON a.id_tratamento = t.id
			INNER JOIN paciente p ON t.id_paciente = p.id
			LEFT JOIN profissional pro ON ag.id_profissional = pro.id
			LEFT JOIN avaliacao av ON a.id_avaliacao = av.id
			${consulta.where}
			ORDER BY ${ordenacaoSql}
		`;

		const linhas = await this.#banco.ExecutaComando(sql, consulta.valores);
		return linhas.map((linha) => this.#mapearLinhaAtendimento(linha));
	}

	#mapearLinhaAtendimento(row) {
		return {
			ate_id: row.ate_id,
			ate_data: row.ate_data,
			ate_horarioInicio: row.ate_horarioInicio,
			ate_horarioFim: row.ate_horarioFim,
			ate_observacoes: row.ate_observacoes,
			ate_tipo: row.ate_tipo,
			ate_status: row.ate_status_banco,
			status_apresentado: row.status_apresentado,
			paciente: {
				id: row.pac_id,
				nome: row.pac_nome,
				cpf: row.pac_cpf,
				telefone: row.pac_telefone,
			},
			tratamento: {
				id: row.tra_id,
				nome: row.tra_nome,
				quantidadeSessoes: row.tra_quantidadeSessoes,
				valorTotal: row.tra_valorTotal,
			},
			profissional: {
				id: row.pro_id,
				nome: row.pro_nome || "Não atribuído",
			},
			agendamento: {
				id: row.age_id,
				data: row.age_data,
				hora: row.age_hora,
				status: row.age_status,
			},
			avaliacao: row.ava_id
				? {
						id: row.ava_id,
						dataAvaliacao: row.ava_dataAvaliacao,
				  }
				: null,
		};
	}
}
