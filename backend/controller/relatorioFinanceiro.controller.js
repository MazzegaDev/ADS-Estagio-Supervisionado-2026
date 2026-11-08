import RelatorioFinanceiroRepository from "../repositories/relatorioFinanceiro.repository.js";
import { gerarRelatorioFinanceiroPDF } from "../utils/gerarRelatorioFinanceiroPDF.js";

export default class RelatorioFinanceiroController {
	#repo;

	constructor(repo = new RelatorioFinanceiroRepository()) {
		this.#repo = repo;
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;
		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(dataConvertida.getTime()) && dataConvertida.toISOString().slice(0, 10) === data;
	}

	#extrairEValidarFiltros(query) {
		const {
			dataInicio,
			dataFim,
			tipoMovimentacao,
			statusFinanceiro,
			formaPagamento,
			idPaciente,
			idTratamento,
			idServico,
			idAtendimento,
			compararCom = "periodo-anterior",
			pagina = "1",
			limite = "10",
			ordenarPor = "data",
			ordem = "desc",
		} = query;

		const filtros = {
			dataInicio: String(dataInicio || "").trim(),
			dataFim: String(dataFim || "").trim(),
			tipoMovimentacao: String(tipoMovimentacao || "").trim(),
			statusFinanceiro: String(statusFinanceiro || "").trim(),
			formaPagamento: String(formaPagamento || "").trim(),
			idPaciente: String(idPaciente || "").trim(),
			idTratamento: String(idTratamento || "").trim(),
			idServico: String(idServico || "").trim(),
			idAtendimento: String(idAtendimento || "").trim(),
		};

		if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}

		if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}

		for (const campo of ["idPaciente", "idTratamento", "idServico", "idAtendimento"]) {
			if (filtros[campo] && !/^[1-9]\d*$/.test(filtros[campo])) {
				const rotulos = {
					idPaciente: "paciente",
					idTratamento: "tratamento",
					idServico: "serviço",
					idAtendimento: "atendimento",
				};
				return { erro: `O ${rotulos[campo]} informado não é válido.` };
			}
		}

		const tiposPermitidos = new Set(["", "todos", "receita", "despesa"]);
		if (!tiposPermitidos.has(filtros.tipoMovimentacao.toLowerCase())) {
			return { erro: "O tipo de movimentação informado não é válido." };
		}

		const statusNormalizado = filtros.statusFinanceiro.toLowerCase();
		if (statusNormalizado && !["todos", "registrada"].includes(statusNormalizado)) {
			return { erro: "O banco não armazena situação de quitação ou vencimento das movimentações." };
		}

		if (filtros.formaPagamento.length > 50) {
			return { erro: "A forma de pagamento informada é inválida." };
		}

		if (!["periodo-anterior", "ano-anterior"].includes(compararCom)) {
			return { erro: "O tipo de comparação informado não é válido." };
		}

		const numeroPagina = Number(pagina);
		const numeroLimite = Number(limite);
		const paginacao = {
			pagina: Number.isInteger(numeroPagina) && numeroPagina > 0 ? numeroPagina : 1,
			limite: Number.isInteger(numeroLimite) && numeroLimite > 0 ? Math.min(100, numeroLimite) : 10,
		};
		const ordenacao = {
			ordenarPor: ["data", "valor", "formaPagamento", "paciente", "tratamento", "id"].includes(ordenarPor)
				? ordenarPor
				: "data",
			ordem: String(ordem).toLowerCase() === "asc" ? "asc" : "desc",
		};

		return { filtros, paginacao, ordenacao, compararCom };
	}

	#formatarData(data) {
		return data.toISOString().slice(0, 10);
	}

	#obterPeriodoAnterior(filtros, compararCom) {
		if (!filtros.dataInicio || !filtros.dataFim) return null;

		const inicioAtual = new Date(`${filtros.dataInicio}T00:00:00.000Z`);
		const fimAtual = new Date(`${filtros.dataFim}T00:00:00.000Z`);
		let inicioAnterior;
		let fimAnterior;

		if (compararCom === "ano-anterior") {
			const anoAnterior = inicioAtual.getUTCFullYear() - 1;
			const diaInicio = Math.min(
				inicioAtual.getUTCDate(),
				new Date(Date.UTC(anoAnterior, inicioAtual.getUTCMonth() + 1, 0)).getUTCDate(),
			);
			const diaFim = Math.min(
				fimAtual.getUTCDate(),
				new Date(Date.UTC(fimAtual.getUTCFullYear() - 1, fimAtual.getUTCMonth() + 1, 0)).getUTCDate(),
			);
			inicioAnterior = new Date(Date.UTC(anoAnterior, inicioAtual.getUTCMonth(), diaInicio));
			fimAnterior = new Date(Date.UTC(fimAtual.getUTCFullYear() - 1, fimAtual.getUTCMonth(), diaFim));
		} else {
			const diasPeriodo = Math.round((fimAtual - inicioAtual) / 86400000) + 1;
			fimAnterior = new Date(inicioAtual.getTime() - 86400000);
			inicioAnterior = new Date(fimAnterior.getTime() - (diasPeriodo - 1) * 86400000);
		}

		return {
			dataInicio: this.#formatarData(inicioAnterior),
			dataFim: this.#formatarData(fimAnterior),
		};
	}

	#montarComparacao(atual, anterior, periodoAnterior) {
		const valorAtual = atual.totalReceitas;
		const valorAnterior = anterior.totalReceitas;
		return {
			periodo: periodoAnterior,
			receitas: {
				valorAtual,
				valorAnterior,
				variacaoAbsoluta: Number((valorAtual - valorAnterior).toFixed(2)),
				variacaoPercentual: valorAnterior > 0
					? Number((((valorAtual - valorAnterior) / valorAnterior) * 100).toFixed(2))
					: null,
				comparacaoDisponivel: anterior.total > 0,
			},
			despesas: null,
			resultadoFinanceiro: null,
			pendencias: null,
		};
	}

	async obterOpcoesFiltros(req, res) {
		try {
			const opcoes = await this.#repo.obterOpcoesFiltros();
			return res.status(200).json(opcoes);
		} catch (error) {
			console.error("Erro ao consultar opções do relatório financeiro", error);
			return res.status(500).json({ msg: "Erro interno ao consultar opções do relatório financeiro." });
		}
	}

	async obterRelatorioFinanceiro(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, paginacao, ordenacao, compararCom } = validacao;
			const periodoAnterior = this.#obterPeriodoAnterior(filtros, compararCom);
			const [indicadores, grafico, porTratamento, porPaciente, porFormaPagamento, movimentacoes, indicadoresAnteriores, graficoAnterior] =
				await Promise.all([
					this.#repo.obterIndicadores(filtros),
					this.#repo.obterGraficoFinanceiro(filtros),
					this.#repo.obterReceitasPorTratamento(filtros),
					this.#repo.obterReceitasPorPaciente(filtros),
					this.#repo.obterReceitasPorFormaPagamento(filtros),
					this.#repo.obterMovimentacoesPaginadas(filtros, { ...paginacao, ...ordenacao }),
					periodoAnterior
						? this.#repo.obterIndicadores({ ...filtros, ...periodoAnterior })
						: Promise.resolve(null),
					periodoAnterior
						? this.#repo.obterGraficoFinanceiro({ ...filtros, ...periodoAnterior })
						: Promise.resolve([]),
				]);

			const totalRegistros = indicadores.total;
			const totalPaginas = Math.ceil(totalRegistros / paginacao.limite) || 1;

			return res.status(200).json({
				indicadores,
				comparacao: indicadoresAnteriores
					? this.#montarComparacao(indicadores, indicadoresAnteriores, periodoAnterior)
					: null,
				grafico,
				graficoAnterior,
				porTratamento,
				porPaciente,
				porFormaPagamento,
				limitacoes: {
					despesas: "O sistema não possui tabela ou registros de despesas.",
					quitacao: "A forma de pagamento não informa se a receita foi efetivamente quitada.",
					pendencias: "Não existem campos de vencimento ou status de pagamento.",
					servicos: "O pagamento está vinculado ao atendimento, que pode conter mais de um serviço; não é possível atribuir o valor a cada serviço sem rateio.",
				},
				paginacao: {
					paginaAtual: paginacao.pagina,
					itensPorPagina: paginacao.limite,
					totalRegistros,
					totalPaginas,
				},
				ordenacao,
				movimentacoes,
			});
		} catch (error) {
			console.error("Erro ao gerar relatório financeiro", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório financeiro." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query);
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros, ordenacao, compararCom } = validacao;
			const periodoAnterior = this.#obterPeriodoAnterior(filtros, compararCom);
			const [indicadores, grafico, porTratamento, porPaciente, porFormaPagamento, movimentacoes, indicadoresAnteriores, graficoAnterior] =
				await Promise.all([
					this.#repo.obterIndicadores(filtros),
					this.#repo.obterGraficoFinanceiro(filtros),
					this.#repo.obterReceitasPorTratamento(filtros),
					this.#repo.obterReceitasPorPaciente(filtros),
					this.#repo.obterReceitasPorFormaPagamento(filtros),
					this.#repo.obterTodasMovimentacoes(filtros, ordenacao),
					periodoAnterior
						? this.#repo.obterIndicadores({ ...filtros, ...periodoAnterior })
						: Promise.resolve(null),
					periodoAnterior
						? this.#repo.obterGraficoFinanceiro({ ...filtros, ...periodoAnterior })
						: Promise.resolve([]),
				]);

			const pdfBuffer = await gerarRelatorioFinanceiroPDF({
				filtros,
				indicadores,
				comparacao: indicadoresAnteriores
					? this.#montarComparacao(indicadores, indicadoresAnteriores, periodoAnterior)
					: null,
				grafico,
				graficoAnterior,
				porTratamento,
				porPaciente,
				porFormaPagamento,
				movimentacoes,
			});

			const hojeStr = new Date().toISOString().slice(0, 10);
			const nomeArquivo = `relatorio-financeiro-${hojeStr}.pdf`;
			res.setHeader("Content-Type", "application/pdf");
			res.setHeader("Content-Disposition", `attachment; filename="${nomeArquivo}"`);
			return res.send(Buffer.from(pdfBuffer));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório financeiro", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório financeiro." });
		}
	}
}
