import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

const moedaBRL = (valor) => (
	valor === null || valor === undefined || valor === ""
		? "Não disponível"
		: Number(valor).toLocaleString("pt-BR", {
			style: "currency",
			currency: "BRL",
			minimumFractionDigits: 2,
			maximumFractionDigits: 2,
		})
);

export async function gerarRelatorioFinanceiroPDF({
	filtros = {},
	indicadores = {},
	comparacao = null,
	grafico = [],
	graficoAnterior = [],
	porTratamento = [],
	porPaciente = [],
	porFormaPagamento = [],
	movimentacoes = [],
}) {
	const secoes = [
		{
			titulo: "Evolução mensal de receitas registradas",
			linhas: grafico.map((item) => `${item.rotulo}: ${moedaBRL(item.receitas)}`),
		},
	];

	if (graficoAnterior.length) {
		secoes.push({
			titulo: "Evolução mensal do período de comparação",
			linhas: graficoAnterior.map((item) => `${item.rotulo}: ${moedaBRL(item.receitas)}`),
		});
	}

	if (comparacao?.receitas) {
		secoes.push({
			titulo: "Comparação de receitas",
			linhas: [
				`Período de referência: ${formatarPeriodoPDF(comparacao.periodo?.dataInicio, comparacao.periodo?.dataFim)}`,
				`Atual: ${moedaBRL(comparacao.receitas.valorAtual)}; anterior: ${moedaBRL(comparacao.receitas.valorAnterior)}; variação: ${moedaBRL(comparacao.receitas.variacaoAbsoluta)} (${comparacao.receitas.variacaoPercentual === null ? "percentual indisponível" : `${comparacao.receitas.variacaoPercentual}%`})`,
			],
		});
	}

	secoes.push(
		{
			titulo: "Receita por tratamento",
			linhas: porTratamento.length
				? porTratamento.map((item) => `${item.nome}: ${moedaBRL(item.totalReceitas)}; ${item.totalAtendimentos} atendimentos; ${item.totalPacientes} pacientes`)
				: ["Nenhum tratamento relacionado às receitas encontradas."],
		},
		{
			titulo: "Receita por forma de pagamento",
			linhas: porFormaPagamento.length
				? porFormaPagamento.map((item) => `${item.formaPagamento}: ${moedaBRL(item.totalReceitas)}; ${item.totalMovimentacoes} movimentações; ${item.participacao}%`)
				: ["Nenhuma forma de pagamento encontrada."],
		},
		{
			titulo: "Pacientes com maior receita registrada",
			linhas: porPaciente.length
				? porPaciente.map((item) => `${item.nome}: ${moedaBRL(item.totalReceitas)}; ${item.totalAtendimentos} atendimentos`)
				: ["Nenhum paciente relacionado às receitas encontradas."],
		},
		{
			titulo: "Limitações dos dados financeiros",
			linhas: [
				"Despesas, quitação e vencimentos não são registrados pelo sistema.",
				"Os valores são receitas registradas e não representam confirmação de pagamento.",
			],
		},
	);

	return gerarPDFRelatorioBase({
		titulo: "Relatório Financeiro",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataInicio, filtros.dataFim) },
			{ rotulo: "Tipo de movimentação", valor: filtros.tipoMovimentacao || "Todas as receitas" },
			{ rotulo: "Forma de pagamento", valor: filtros.formaPagamento || "Todas" },
			{ rotulo: "Paciente (ID)", valor: filtros.idPaciente || "Todos" },
			{ rotulo: "Tratamento (ID)", valor: filtros.idTratamento || "Todos" },
			{ rotulo: "Serviço (ID)", valor: filtros.idServico || "Todos" },
			{ rotulo: "Atendimento (ID)", valor: filtros.idAtendimento || "Todos" },
		],
		indicadores: [
			{ rotulo: "Receitas registradas", valor: moedaBRL(indicadores.totalReceitas) },
			{ rotulo: "Movimentações", valor: indicadores.total ?? 0 },
			{ rotulo: "Atendimentos", valor: indicadores.totalAtendimentos ?? 0 },
			{ rotulo: "Pacientes", valor: indicadores.totalPacientes ?? 0 },
			{ rotulo: "Ticket médio por atendimento", valor: moedaBRL(indicadores.ticketMedioAtendimento) },
			{ rotulo: "Ticket médio por paciente", valor: moedaBRL(indicadores.ticketMedioPaciente) },
		],
		secoes,
		colunas: [
			{ chave: "id", rotulo: "ID", largura: 0.06 },
			{ chave: "data", rotulo: "Data", largura: 0.11 },
			{ chave: "paciente", rotulo: "Paciente", largura: 0.18 },
			{ chave: "tratamento", rotulo: "Tratamento", largura: 0.19 },
			{ chave: "atendimento", rotulo: "Atendimento", largura: 0.12 },
			{ chave: "pagamento", rotulo: "Forma de pagamento", largura: 0.17 },
			{ chave: "valor", rotulo: "Valor registrado", largura: 0.17 },
		],
		registros: movimentacoes.map((item) => ({
			id: item.mov_id ?? "—",
			data: formatarDataPDF(item.data),
			paciente: item.paciente?.nome || "—",
			tratamento: item.tratamento?.nome || "—",
			atendimento: item.atendimento?.id ? `#${item.atendimento.id}` : "—",
			pagamento: item.formaPagamento || "—",
			valor: moedaBRL(item.valor),
		})),
	});
}
