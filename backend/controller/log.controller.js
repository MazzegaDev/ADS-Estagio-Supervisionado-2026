import LogRepository from "../repositories/log.repository.js";

const TAMANHO_PAGINA_MAXIMO = 100;
const TAMANHO_LOTE_EXPORTACAO = 500;
const ID_MAXIMO = 2147483647;

export default class LogController {
	#repo;

	constructor(repo = new LogRepository()) {
		this.#repo = repo;
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(dataConvertida.getTime())
			&& dataConvertida.toISOString().slice(0, 10) === data;
	}

	#extrairFiltros(query = {}) {
		const campos = ["dataInicio", "dataFim", "idUsuario", "acao", "modulo", "busca", "pagina", "limite", "ordem"];
		if (campos.some((campo) => query[campo] !== undefined && typeof query[campo] !== "string")) {
			return { erro: "Os parâmetros devem ser informados como valores únicos." };
		}

		const filtros = {
			dataInicio: (query.dataInicio || "").trim(),
			dataFim: (query.dataFim || "").trim(),
			idUsuario: (query.idUsuario || "").trim(),
			acao: (query.acao || "").trim(),
			modulo: (query.modulo || "").trim(),
			busca: (query.busca || "").trim(),
		};

		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}
		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}
		if (
			filtros.idUsuario
			&& (!/^[1-9]\d*$/.test(filtros.idUsuario) || Number(filtros.idUsuario) > ID_MAXIMO)
		) {
			return { erro: "O usuário informado não é válido." };
		}
		if (filtros.acao.length > 50 || filtros.modulo.length > 50 || filtros.busca.length > 100) {
			return { erro: "Um ou mais filtros excedem o tamanho permitido." };
		}

		const paginaTexto = query.pagina || "1";
		const limiteTexto = query.limite || "25";
		if (!/^[1-9]\d*$/.test(paginaTexto) || !/^[1-9]\d*$/.test(limiteTexto)) {
			return { erro: "A página e a quantidade de registros devem ser números positivos." };
		}

		const pagina = Number(paginaTexto);
		const limiteSolicitado = Number(limiteTexto);
		if (!Number.isSafeInteger(pagina) || !Number.isSafeInteger(limiteSolicitado) || pagina > 100000) {
			return { erro: "A página ou a quantidade de registros informada é inválida." };
		}

		const ordem = (query.ordem || "desc").toLowerCase();
		if (!["asc", "desc"].includes(ordem)) {
			return { erro: "A ordenação informada não é válida." };
		}

		return {
			filtros,
			paginacao: {
				pagina,
				limite: Math.min(TAMANHO_PAGINA_MAXIMO, limiteSolicitado),
			},
			ordem,
		};
	}

	#sanitizarDescricao(descricao) {
		if (typeof descricao !== "string") return descricao;
		return descricao
			.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF ocultado]")
			.replace(
				/\b(senha|password|token|jwt|secret|cookie|credencial)\b(\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^,;\r\n]*)/gi,
				"$1$2[ocultado]",
			);
	}

	#sanitizarRegistro(registro) {
		return { ...registro, descricao: this.#sanitizarDescricao(registro.descricao) };
	}

	async obterOpcoesFiltros(req, res) {
		try {
			const opcoes = await this.#repo.obterOpcoesFiltros();
			return res.status(200).json(opcoes);
		} catch (error) {
			console.error("Erro ao consultar opções dos logs", error);
			return res.status(500).json({ msg: "Não foi possível carregar as opções dos logs." });
		}
	}

	async listar(req, res) {
		try {
			const validacao = this.#extrairFiltros(req.query);
			if (validacao.erro) return res.status(400).json({ msg: validacao.erro });

			const { filtros, paginacao, ordem } = validacao;
			const [registros, indicadores] = await Promise.all([
				this.#repo.consultarPaginado(filtros, { ...paginacao, ordem }),
				this.#repo.obterIndicadores(filtros),
			]);
			const totalPaginas = Math.max(1, Math.ceil(indicadores.total / paginacao.limite));

			return res.status(200).json({
				registros: registros.map((registro) => this.#sanitizarRegistro(registro)),
				indicadores,
				paginacao: {
					paginaAtual: paginacao.pagina,
					itensPorPagina: paginacao.limite,
					totalRegistros: indicadores.total,
					totalPaginas,
				},
				ordem,
			});
		} catch (error) {
			console.error("Erro ao consultar logs do sistema", error);
			return res.status(500).json({ msg: "Não foi possível consultar os logs do sistema." });
		}
	}

	async obterPorId(req, res) {
		try {
			if (!/^[1-9]\d*$/.test(req.params.id || "") || Number(req.params.id) > ID_MAXIMO) {
				return res.status(400).json({ msg: "O identificador do log informado não é válido." });
			}

			const registro = await this.#repo.obterPorId(Number(req.params.id));
			if (!registro) return res.status(404).json({ msg: "Log não encontrado." });
			return res.status(200).json(this.#sanitizarRegistro(registro));
		} catch (error) {
			console.error("Erro ao consultar detalhes do log", error);
			return res.status(500).json({ msg: "Não foi possível consultar os detalhes do log." });
		}
	}

	async exportarCsv(req, res) {
		try {
			const validacao = this.#extrairFiltros({ ...req.query, pagina: "1", limite: "25" });
			if (validacao.erro) return res.status(400).json({ msg: validacao.erro });
			const { filtros } = validacao;
			const cabecalho = ["ID", "Data e horário", "ID do usuário", "E-mail", "Perfil", "Ação", "Módulo", "ID do registro", "Descrição"];

			res.status(200);
			res.setHeader("Content-Type", "text/csv; charset=utf-8");
			res.setHeader("Content-Disposition", 'attachment; filename="logs-do-sistema.csv"');
			const escrever = async (conteudo) => {
				if (!res.write(conteudo)) {
					await new Promise((resolve) => res.once("drain", resolve));
				}
			};
			await escrever(`\uFEFF${cabecalho.join(";")}\r\n`);

			const escaparCsv = (valor) => {
				let texto = String(valor ?? "");
				if (/^[\t\r ]*[=+\-@]/.test(texto)) texto = `'${texto}`;
				return `"${texto.replace(/"/g, '""')}"`;
			};
			let offset = 0;
			while (true) {
				const lote = await this.#repo.consultarParaExportacao(filtros, offset, TAMANHO_LOTE_EXPORTACAO);
				if (lote.length === 0) break;

				const conteudo = lote.map((registro) => [
					registro.id,
					registro.data,
					registro.usuarioId,
					registro.usuarioEmail,
					registro.usuarioPerfil,
					registro.acao,
					registro.modulo,
					registro.registroId,
					this.#sanitizarDescricao(registro.descricao),
				].map(escaparCsv).join(";")).join("\r\n");
				await escrever(`${conteudo}\r\n`);
				offset += lote.length;
				if (lote.length < TAMANHO_LOTE_EXPORTACAO) break;
			}

			return res.end();
		} catch (error) {
			console.error("Erro ao exportar logs do sistema", error);
			if (res.headersSent) return res.end();
			return res.status(500).json({ msg: "Não foi possível exportar os logs do sistema." });
		}
	}
}
