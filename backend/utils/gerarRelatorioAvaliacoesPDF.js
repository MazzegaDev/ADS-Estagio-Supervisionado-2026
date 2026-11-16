import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

export async function gerarRelatorioAvaliacoesPDF({
	filtros = {},
	estatisticas = {},
	listaDetalhada = [],
}) {
	const profissionalDestaque = estatisticas.profissionalDestaque;
	return await gerarPDFRelatorioBase({
		titulo: "Relatório de Avaliações",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Profissional (ID)", valor: filtros.id_profissional || "Todos" },
			{ rotulo: "Paciente (nome ou CPF)", valor: filtros.paciente || "Todos" },
		],
		indicadores: [
			{ rotulo: "Total de avaliações", valor: estatisticas.totalAvaliacoes ?? 0 },
			{ rotulo: "Pacientes únicos", valor: estatisticas.pacientesUnicos ?? 0 },
			{ rotulo: "Média diária", valor: estatisticas.mediaDiaria ?? 0 },
			{
				rotulo: "Profissional destaque",
				valor: profissionalDestaque?.nome || "—",
			},
		],
		colunas: [
			{ chave: "data", rotulo: "Data", largura: 0.11 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.16 },
			{ chave: "profissional", rotulo: "Profissional", largura: 0.16 },
			{ chave: "queixa", rotulo: "Queixa / objetivo", largura: 0.19 },
			{ chave: "resultado", rotulo: "Resultado / diagnóstico", largura: 0.19 },
			{ chave: "status", rotulo: "Status", largura: 0.09 },
			{ chave: "observacao", rotulo: "Observações", largura: 0.10 },
		],
		registros: listaDetalhada.map((avaliacao) => ({
			data: formatarDataPDF(avaliacao.dataAvaliacao),
			paciente: avaliacao.paciente_nome || "—",
			profissional: avaliacao.profissional_nome || "—",
			queixa: avaliacao.queixa || "—",
			resultado: avaliacao.resultado || "—",
			status: avaliacao.status || "—",
			observacao: avaliacao.observacao || "—",
		})),
	});
}
