import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

const ROTULOS_FOTOS = {
	todos: "Todos",
	com_fotos: "Com fotos",
	sem_fotos: "Sem fotos",
};

export async function gerarRelatorioEvolucoesPDF({
	filtros = {},
	estatisticas = {},
	listaDetalhada = [],
}) {
	return await gerarPDFRelatorioBase({
		titulo: "Relatório de Evolução dos Clientes",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Profissional (ID)", valor: filtros.id_profissional || "Todos" },
			{ rotulo: "Paciente (nome ou CPF)", valor: filtros.paciente || "Todos" },
			{ rotulo: "Documentação fotográfica", valor: ROTULOS_FOTOS[filtros.comFotos] || "Todos" },
		],
		indicadores: [
			{ rotulo: "Total de evoluções", valor: estatisticas.totalEvolucoes ?? 0 },
			{ rotulo: "Pacientes acompanhados", valor: estatisticas.pacientesUnicos ?? 0 },
			{ rotulo: "Média por paciente", valor: estatisticas.mediaPorPaciente ?? 0 },
			{
				rotulo: "Documentação fotográfica",
				valor: `${estatisticas.taxaDocumentacaoFotografica ?? 0}%`,
			},
			{
				rotulo: "Fotos Antes / Depois",
				valor: `${estatisticas.totalFotosAntes ?? 0} / ${estatisticas.totalFotosDepois ?? 0}`,
			},
		],
		colunas: [
			{ chave: "data", rotulo: "Data", largura: 0.10 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.16 },
			{ chave: "profissional", rotulo: "Profissional", largura: 0.16 },
			{ chave: "descricao", rotulo: "Anotações da evolução", largura: 0.34 },
			{ chave: "fotosAntes", rotulo: "Fotos Antes", largura: 0.08 },
			{ chave: "fotosDepois", rotulo: "Fotos Depois", largura: 0.08 },
			{ chave: "totalFotos", rotulo: "Total de fotos", largura: 0.08 },
		],
		registros: listaDetalhada.map((evolucao) => ({
			data: formatarDataPDF(evolucao.data),
			paciente: evolucao.paciente_nome || "—",
			profissional: evolucao.profissional_nome || "—",
			descricao: evolucao.descricao || "—",
			fotosAntes: evolucao.fotos_antes ?? 0,
			fotosDepois: evolucao.fotos_depois ?? 0,
			totalFotos: evolucao.total_fotos ?? 0,
		})),
	});
}
