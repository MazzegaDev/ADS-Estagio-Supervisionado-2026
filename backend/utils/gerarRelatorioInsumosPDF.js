import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

export async function gerarRelatorioInsumosPDF({
	filtros = {},
	indicadores = {},
	grafico = [],
	insumos = [],
}) {
	return gerarPDFRelatorioBase({
		titulo: "Relatório de Insumos",
		filtros: [
			{ rotulo: "Período de utilização", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Insumo (ID)", valor: filtros.idInsumo || "Todos" },
			{ rotulo: "Paciente (ID)", valor: filtros.idPaciente || "Todos" },
			{ rotulo: "Tratamento (ID)", valor: filtros.idTratamento || "Todos" },
			{ rotulo: "Atendimento (ID)", valor: filtros.idAtendimento || "Todos" },
		],
		indicadores: [
			{ rotulo: "Insumos cadastrados", valor: indicadores.totalInsumos ?? 0 },
			{ rotulo: "Unidades utilizadas", valor: indicadores.totalUnidadesUtilizadas ?? 0 },
			{ rotulo: "Atendimentos com insumos", valor: indicadores.atendimentosComInsumos ?? 0 },
			{ rotulo: "Insumo mais utilizado", valor: indicadores.insumoMaisUtilizado || "Nenhum" },
		],
		secoes: [{
			titulo: "Utilização por período",
			linhas: grafico.map((item) => `${item.rotulo || formatarDataPDF(item.periodo)}: ${item.total ?? 0} unidades`),
		}],
		colunas: [
			{ chave: "insumo", rotulo: "Insumo", largura: 0.19 },
			{ chave: "quantidade", rotulo: "Quantidade", largura: 0.10 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.17 },
			{ chave: "tratamento", rotulo: "Tratamento", largura: 0.17 },
			{ chave: "atendimento", rotulo: "Atendimento", largura: 0.13 },
			{ chave: "data", rotulo: "Data de utilização", largura: 0.16 },
		],
		registros: insumos.map((item) => ({
			insumo: item.insumo?.nome || "—",
			quantidade: item.quantidadeUtilizada ?? 0,
			paciente: item.paciente?.nome || "—",
			tratamento: item.tratamento?.nome || "—",
			atendimento: item.atendimento?.id ? `#${item.atendimento.id}` : "—",
			data: formatarDataPDF(item.dataUtilizacao),
		})),
	});
}
