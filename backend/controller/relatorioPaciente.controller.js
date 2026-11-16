import RelatorioPacienteRepository from "../repositories/relatorioPaciente.repository.js";
import { gerarRelatorioPacientesPDF } from "../utils/gerarRelatorioPacientesPDF.js";

export default class RelatorioPacienteController {
	#repo;

	constructor(repo = new RelatorioPacienteRepository()) {
		this.#repo = repo;
	}

	#validarData(data) {
		if (!data) return true;
		if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

		const dataConvertida = new Date(`${data}T00:00:00.000Z`);
		return !Number.isNaN(dataConvertida.getTime())
			&& dataConvertida.toISOString().slice(0, 10) === data;
	}

	#extrairEValidarFiltros(query) {
		const parametros = {
			dataCadastroInicio: query.dataCadastroInicio,
			dataCadastroFim: query.dataCadastroFim,
			status: query.status,
			buscaTextual: query.buscaTextual,
		};

		if (Object.values(parametros).some(
			(valor) => valor !== undefined && typeof valor !== "string",
		)) {
			return { erro: "Os filtros devem ser informados como valores únicos." };
		}

		const filtros = {
			dataCadastroInicio: (parametros.dataCadastroInicio || "").trim(),
			dataCadastroFim: (parametros.dataCadastroFim || "").trim(),
			status: (parametros.status || "").trim(),
			buscaTextual: (parametros.buscaTextual || "").trim(),
		};

		if (
			!this.#validarData(filtros.dataCadastroInicio)
			|| !this.#validarData(filtros.dataCadastroFim)
		) {
			return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
		}

		if (
			filtros.dataCadastroInicio
			&& filtros.dataCadastroFim
			&& filtros.dataCadastroInicio > filtros.dataCadastroFim
		) {
			return { erro: "A data inicial não pode ser posterior à data final." };
		}

		const statusNormalizado = filtros.status
			.normalize("NFD")
			.replace(/[\u0300-\u036f]/g, "")
			.toLowerCase();
		if (statusNormalizado && !["ativo", "inativo"].includes(statusNormalizado)) {
			return { erro: "O status informado não é válido." };
		}

		if (filtros.buscaTextual.length > 100) {
			return { erro: "A busca textual deve ter no máximo 100 caracteres." };
		}

		filtros.status = statusNormalizado
			? statusNormalizado[0].toUpperCase() + statusNormalizado.slice(1)
			: "";

		return { filtros };
	}

	async obterRelatorioPacientes(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query || {});
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros } = validacao;
			const [estatisticas, grafico, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarDadosGrafico(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);

			return res.status(200).json({ estatisticas, grafico, listaDetalhada });
		} catch (error) {
			console.error("Erro ao gerar relatório de pacientes", error);
			return res.status(500).json({ msg: "Erro interno ao gerar relatório de pacientes." });
		}
	}

	async exportarPdf(req, res) {
		try {
			const validacao = this.#extrairEValidarFiltros(req.query || {});
			if (validacao.erro) {
				return res.status(400).json({ msg: validacao.erro });
			}

			const { filtros } = validacao;
			const [estatisticas, listaDetalhada] = await Promise.all([
				this.#repo.gerarEstatisticas(filtros),
				this.#repo.gerarListaDetalhada(filtros),
			]);
			const pdf = await gerarRelatorioPacientesPDF({ filtros, estatisticas, listaDetalhada });
			const dataEmissao = new Date().toISOString().slice(0, 10);

			res.setHeader("Content-Type", "application/pdf");
			res.setHeader(
				"Content-Disposition",
				`attachment; filename="relatorio-pacientes-${dataEmissao}.pdf"`,
			);
			return res.status(200).send(Buffer.from(pdf));
		} catch (error) {
			console.error("Erro ao exportar PDF do relatório de pacientes", error);
			return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de pacientes." });
		}
	}
}
