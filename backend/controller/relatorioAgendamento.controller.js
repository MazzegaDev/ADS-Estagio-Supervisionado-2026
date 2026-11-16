import RelatorioAgendamentoRepository from "../repositories/relatorioAgendamento.repository.js";
import { gerarRelatorioAgendamentosPDF } from "../utils/gerarRelatorioAgendamentosPDF.js";

export default class RelatorioAgendamentoController {
    #repo;

    constructor(repo = new RelatorioAgendamentoRepository()) {
        this.#repo = repo;
    }

    #normalizarStatus(status) {
        return status
            .trim()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR");
    }

    #validarData(data) {
        if (data === "") return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

        const dataConvertida = new Date(`${data}T00:00:00.000Z`);
        return !Number.isNaN(dataConvertida.getTime()) &&
            dataConvertida.toISOString().slice(0, 10) === data;
    }

    #extrairEValidarFiltros(query = {}) {
        const { dataInicio, dataFim, status, idProfissional } = query;
        const parametros = { dataInicio, dataFim, status, idProfissional };

        if (Object.values(parametros).some((valor) => valor !== undefined && typeof valor !== "string")) {
            return { erro: "Os filtros devem ser informados como valores únicos." };
        }

        const filtros = {
            dataInicio: (dataInicio || "").trim(),
            dataFim: (dataFim || "").trim(),
            status: (status || "").trim(),
            idProfissional: (idProfissional || "").trim()
        };

        if (!this.#validarData(filtros.dataInicio) || !this.#validarData(filtros.dataFim)) {
            return { erro: "As datas devem estar no formato válido AAAA-MM-DD." };
        }

        if (filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim) {
            return { erro: "A data inicial não pode ser posterior à data final." };
        }

        if (filtros.idProfissional && !/^[1-9]\d*$/.test(filtros.idProfissional)) {
            return { erro: "O profissional informado não é válido." };
        }

        const statusPermitidos = new Set([
            "agendado",
            "cancelado",
            "concluido",
            "finalizado",
            "faltou",
            "pendente"
        ]);
        if (filtros.status && !statusPermitidos.has(this.#normalizarStatus(filtros.status))) {
            return { erro: "O status informado não é válido." };
        }

        return { filtros };
    }

    async obterRelatorioAgendamentos(req, res) {
        const validacao = this.#extrairEValidarFiltros(req.query || {});
        if (validacao.erro) {
            return res.status(400).json({ msg: validacao.erro });
        }

        try {
            const { filtros } = validacao;
            const [indicadores, agendamentos] = await Promise.all([
                this.#repo.gerarEstatisticasAgendamentos(filtros),
                this.#repo.gerarListaAgendamentos(filtros)
            ]);

            return res.status(200).json({ indicadores, agendamentos });
        } catch (error) {
            console.error("Erro ao gerar relatório de agendamentos", error);
            return res.status(500).json({ msg: "Erro interno ao gerar relatório de agendamentos." });
        }
    }

    async exportarPdf(req, res) {
        const validacao = this.#extrairEValidarFiltros(req.query || {});
        if (validacao.erro) {
            return res.status(400).json({ msg: validacao.erro });
        }

        try {
            const { filtros } = validacao;
            const [indicadores, agendamentos] = await Promise.all([
                this.#repo.gerarEstatisticasAgendamentos(filtros),
                this.#repo.gerarListaAgendamentos(filtros),
            ]);
            const pdf = await gerarRelatorioAgendamentosPDF({ filtros, indicadores, agendamentos });
            const dataEmissao = new Date().toISOString().slice(0, 10);

            res.setHeader("Content-Type", "application/pdf");
            res.setHeader(
                "Content-Disposition",
                `attachment; filename="relatorio-agendamentos-${dataEmissao}.pdf"`,
            );
            return res.status(200).send(Buffer.from(pdf));
        } catch (error) {
            console.error("Erro ao exportar PDF do relatório de agendamentos", error);
            return res.status(500).json({ msg: "Erro interno ao gerar o PDF do relatório de agendamentos." });
        }
    }
}
