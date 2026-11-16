import {
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

const moedaBRL = (valor) => Number(valor ?? 0).toLocaleString("pt-BR", {
	style: "currency",
	currency: "BRL",
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

export async function gerarRelatorioServicosPDF({
	filtros = {},
	estatisticas = {},
	graficos = [],
	listaDetalhada = [],
}) {
	const destaque = estatisticas.servicoMaisDemandado;
	return gerarPDFRelatorioBase({
		titulo: "Relatório de Serviços",
		filtros: [
			{ rotulo: "Período dos agendamentos", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Busca por serviço", valor: filtros.busca || "Todos" },
		],
		indicadores: [
			{ rotulo: "Serviços cadastrados", valor: estatisticas.totalServicos ?? 0 },
			{ rotulo: "Valor médio", valor: moedaBRL(estatisticas.valorMedio) },
			{
				rotulo: "Serviço mais demandado",
				valor: destaque?.nome || "Nenhum",
			},
			{
				rotulo: "Agendamentos do serviço líder",
				valor: destaque?.totalAgendamentos ?? 0,
			},
		],
		secoes: [{
			titulo: "Agendamentos por serviço",
			linhas: graficos.map((item) => `${item.nome}: ${item.totalAgendamentos ?? 0} agendamentos`),
		}],
		colunas: [
			{ chave: "id", rotulo: "ID", largura: 0.08 },
			{ chave: "nome", rotulo: "Serviço", largura: 0.32 },
			{ chave: "duracao", rotulo: "Duração", largura: 0.14 },
			{ chave: "valor", rotulo: "Valor", largura: 0.18 },
			{ chave: "agendamentos", rotulo: "Agendamentos no período", largura: 0.28 },
		],
		registros: listaDetalhada.map((servico) => ({
			id: servico.id ?? "—",
			nome: servico.nome || "—",
			duracao: servico.duracao || "—",
			valor: moedaBRL(servico.valor),
			agendamentos: servico.totalAgendamentos ?? 0,
		})),
	});
}
