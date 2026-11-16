import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

export async function gerarRelatorioAtendimentosPDF({
	filtros = {},
	indicadores = {},
	grafico = [],
	atendimentos = [],
	nomesFiltros = {},
}) {
	return gerarPDFRelatorioBase({
		titulo: "Relatório de Atendimentos",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Paciente", valor: nomesFiltros.paciente || filtros.idPaciente || "Todos" },
			{ rotulo: "Tratamento", valor: nomesFiltros.tratamento || filtros.idTratamento || "Todos" },
			{ rotulo: "Status", valor: nomesFiltros.status || filtros.status || "Todos" },
		],
		indicadores: [
			{ rotulo: "Total", valor: indicadores.total ?? 0 },
			{ rotulo: "Concluídos", valor: indicadores.concluidos ?? 0 },
			{ rotulo: "Em andamento", valor: indicadores.emAndamento ?? 0 },
			{ rotulo: "Não iniciados", valor: indicadores.naoIniciados ?? 0 },
			{ rotulo: "Cancelados", valor: indicadores.cancelados ?? 0 },
		],
		secoes: [{
			titulo: "Atendimentos concluídos por período",
			linhas: grafico.map((item) => `${item.rotuloCompleto || item.rotulo || formatarDataPDF(item.periodo)}: ${item.total ?? 0} atendimentos`),
		}],
		colunas: [
			{ chave: "id", rotulo: "ID", largura: 0.06 },
			{ chave: "data", rotulo: "Data e horário", largura: 0.12 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.16 },
			{ chave: "tratamento", rotulo: "Tratamento", largura: 0.17 },
			{ chave: "profissional", rotulo: "Profissional", largura: 0.15 },
			{ chave: "tipo", rotulo: "Tipo", largura: 0.12 },
			{ chave: "status", rotulo: "Status", largura: 0.10 },
			{ chave: "observacoes", rotulo: "Observações", largura: 0.12 },
		],
		registros: atendimentos.map((atendimento) => ({
			id: atendimento.ate_id ?? "—",
			data: `${formatarDataPDF(atendimento.ate_data)} ${atendimento.ate_horarioInicio || ""}`.trim(),
			paciente: atendimento.paciente?.nome || "—",
			tratamento: atendimento.tratamento?.nome || "—",
			profissional: atendimento.profissional?.nome || "—",
			tipo: atendimento.ate_tipo || "—",
			status: atendimento.status_apresentado || atendimento.ate_status || "—",
			observacoes: atendimento.ate_observacoes || "—",
		})),
	});
}
