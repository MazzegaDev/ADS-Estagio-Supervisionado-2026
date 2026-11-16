import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

export async function gerarRelatorioAgendamentosPDF({ filtros = {}, indicadores = {}, agendamentos = [] }) {
	const hoje = new Date().toISOString().slice(0, 10);
	const formatarStatus = (agendamento) => (
		agendamento.age_status === "Pendente"
		|| (agendamento.age_status === "Agendado" && String(agendamento.age_data).slice(0, 10) < hoje)
			? "Pendente"
			: agendamento.age_status || "—"
	);

	return await gerarPDFRelatorioBase({
		titulo: "Relatório de Agendamentos",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Profissional (ID)", valor: filtros.idProfissional || "Todos" },
			{ rotulo: "Status", valor: filtros.status || "Todos" },
		],
		indicadores: [
			{ rotulo: "Total", valor: indicadores.total ?? 0 },
			{ rotulo: "Agendados", valor: indicadores.agendados ?? 0 },
			{ rotulo: "Concluídos", valor: indicadores.concluidos ?? 0 },
			{ rotulo: "Pendentes", valor: indicadores.pendentes ?? 0 },
			{ rotulo: "Cancelados", valor: indicadores.cancelados ?? 0 },
			{ rotulo: "Faltas", valor: indicadores.faltas ?? 0 },
		],
		colunas: [
			{ chave: "data", rotulo: "Data e horário", largura: 0.16 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.17 },
			{ chave: "profissional", rotulo: "Profissional", largura: 0.17 },
			{ chave: "servicos", rotulo: "Serviços", largura: 0.20 },
			{ chave: "status", rotulo: "Status", largura: 0.12 },
			{ chave: "observacao", rotulo: "Observações", largura: 0.18 },
		],
		registros: agendamentos.map((agendamento) => ({
			data: `${formatarDataPDF(agendamento.age_data)} ${String(agendamento.age_hora || "").slice(0, 5)}`.trim(),
			paciente: agendamento.paciente_nome || "—",
			profissional: agendamento.profissional_nome || "—",
			servicos: agendamento.servicos_nomes || "—",
			status: formatarStatus(agendamento),
			observacao: agendamento.age_observacao || "—",
		})),
	});
}
