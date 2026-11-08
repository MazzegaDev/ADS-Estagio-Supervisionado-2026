import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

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
	const pdfDoc = await PDFDocument.create();
	const fonteNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
	const fonteBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
	const margem = 40;
	const largura = 515;
	const altura = 841.89;
	const corEscura = rgb(0.25, 0.2, 0.2);
	const corSuave = rgb(0.52, 0.47, 0.43);
	const corPrimaria = rgb(0.55, 0.38, 0.36);
	const corFundo = rgb(0.95, 0.92, 0.9);
	const corBorda = rgb(0.9, 0.86, 0.84);
	let pagina;
	let y;

	const textoSeguro = (texto) => String(texto ?? "-")
		.replace(/[—–]/g, "-")
		.replace(/[^\x20-\xFF]/g, "?");
	const formatarData = (dataStr) => {
		if (!dataStr) return "-";
		const partes = String(dataStr).slice(0, 10).split("-");
		return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : textoSeguro(dataStr);
	};
	const formatarMoeda = (valor) => Number(valor ?? 0).toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
	const encurtar = (texto, limite) => {
		const seguro = textoSeguro(texto);
		return seguro.length > limite ? `${seguro.slice(0, limite - 3)}...` : seguro;
	};

	const periodo = filtros.dataInicio || filtros.dataFim
		? `${formatarData(filtros.dataInicio)} ate ${formatarData(filtros.dataFim)}`
		: "Todo o periodo disponivel";

	function criarPagina() {
		pagina = pdfDoc.addPage([595.28, altura]);
		pagina.drawRectangle({
			x: margem,
			y: 770,
			width: largura,
			height: 50,
			color: corFundo,
			borderColor: corBorda,
			borderWidth: 1,
		});
		pagina.drawText("CLINICA PRO SAGE", { x: margem + 12, y: 802, size: 9, font: fonteBold, color: corPrimaria });
		pagina.drawText("Relatorio Financeiro", { x: margem + 12, y: 782, size: 18, font: fonteBold, color: corEscura });
		pagina.drawText(`Gerado: ${new Date().toLocaleString("pt-BR")}`, {
			x: 380,
			y: 782,
			size: 7,
			font: fonteNormal,
			color: corSuave,
		});
		pagina.drawText(`Periodo: ${periodo}`, { x: margem + 12, y: 756, size: 8, font: fonteNormal, color: corEscura });
		y = 735;
	}

	function garantirEspaco(espaco = 24) {
		if (y < 55 + espaco) criarPagina();
	}

	function desenharTitulo(texto) {
		garantirEspaco(30);
		pagina.drawText(textoSeguro(texto), { x: margem, y, size: 12, font: fonteBold, color: corEscura });
		y -= 18;
	}

	function desenharLinha(texto, { size = 8, color = corEscura, x = margem, maxChars = 110 } = {}) {
		garantirEspaco(16);
		pagina.drawText(encurtar(texto, maxChars), { x, y, size, font: fonteNormal, color });
		y -= 13;
	}

	criarPagina();
	const cards = [
		["Receitas registradas", formatarMoeda(indicadores.totalReceitas)],
		["Movimentacoes", String(indicadores.total ?? 0)],
		["Atendimentos", String(indicadores.totalAtendimentos ?? 0)],
		["Pacientes", String(indicadores.totalPacientes ?? 0)],
	];
	const cardWidth = (largura - 18) / cards.length;
	cards.forEach(([label, valor], index) => {
		const x = margem + index * (cardWidth + 6);
		pagina.drawRectangle({ x, y: y - 44, width: cardWidth, height: 44, color: rgb(1, 1, 1), borderColor: corBorda, borderWidth: 1 });
		pagina.drawRectangle({ x, y: y - 2, width: cardWidth, height: 2, color: corPrimaria });
		pagina.drawText(label, { x: x + 7, y: y - 17, size: 7, font: fonteNormal, color: corSuave });
		pagina.drawText(valor, { x: x + 7, y: y - 34, size: 9, font: fonteBold, color: corEscura });
	});
	y -= 58;

	desenharTitulo("Filtros aplicados");
	const filtrosAtivos = [
		["Tipo", filtros.tipoMovimentacao],
		["Forma de pagamento", filtros.formaPagamento],
		["Paciente", filtros.idPaciente],
		["Tratamento", filtros.idTratamento],
		["Servico", filtros.idServico],
		["Atendimento", filtros.idAtendimento],
	].filter(([, valor]) => valor);
	desenharLinha(filtrosAtivos.length
		? filtrosAtivos.map(([nome, valor]) => `${nome}: ${valor}`).join(" | ")
		: "Sem filtros adicionais.");
	desenharLinha("Despesas, quitacao e vencimentos nao sao registrados pelo sistema; estes totais nao podem ser calculados.");

	if (comparacao) {
		desenharTitulo("Comparacao de receitas registradas");
		desenharLinha(`Periodo de referencia: ${formatarData(comparacao.periodo.dataInicio)} ate ${formatarData(comparacao.periodo.dataFim)}`);
		desenharLinha(`Atual: ${formatarMoeda(comparacao.receitas.valorAtual)} | Anterior: ${formatarMoeda(comparacao.receitas.valorAnterior)} | Variacao: ${formatarMoeda(comparacao.receitas.variacaoAbsoluta)}${comparacao.receitas.variacaoPercentual === null ? " (percentual indisponivel)" : ` (${comparacao.receitas.variacaoPercentual}%)`}`);
	}

	desenharTitulo("Evolucao mensal de receitas registradas");
	const maiorReceita = Math.max(0, ...grafico.map((item) => Number(item.receitas ?? 0)));
	if (!grafico.length) {
		desenharLinha("Nenhum registro no periodo consultado.", { color: corSuave });
	} else {
		for (const item of grafico) {
			garantirEspaco(18);
			const barraMaxima = 270;
			const barraLargura = maiorReceita > 0 ? Math.max(1, (Number(item.receitas) / maiorReceita) * barraMaxima) : 0;
			pagina.drawText(textoSeguro(item.rotulo), { x: margem, y, size: 7, font: fonteNormal, color: corSuave });
			pagina.drawRectangle({ x: margem + 55, y: y - 2, width: barraLargura, height: 8, color: corPrimaria });
			pagina.drawText(formatarMoeda(item.receitas), { x: margem + 340, y, size: 7, font: fonteNormal, color: corEscura });
			y -= 14;
		}
	}

	if (graficoAnterior.length) {
		desenharTitulo("Evolucao mensal do periodo de comparacao");
		const maiorReceitaAnterior = Math.max(0, ...graficoAnterior.map((item) => Number(item.receitas ?? 0)));
		for (const item of graficoAnterior) {
			garantirEspaco(18);
			const barraMaxima = 270;
			const barraLargura = maiorReceitaAnterior > 0
				? Math.max(1, (Number(item.receitas) / maiorReceitaAnterior) * barraMaxima)
				: 0;
			pagina.drawText(textoSeguro(item.rotulo), { x: margem, y, size: 7, font: fonteNormal, color: corSuave });
			pagina.drawRectangle({ x: margem + 55, y: y - 2, width: barraLargura, height: 8, color: corPrimaria });
			pagina.drawText(formatarMoeda(item.receitas), { x: margem + 340, y, size: 7, font: fonteNormal, color: corEscura });
			y -= 14;
		}
	}

	desenharTitulo("Receita por tratamento");
	if (!porTratamento.length) {
		desenharLinha("Nenhum tratamento relacionado as receitas encontradas.", { color: corSuave });
	} else {
		for (const item of porTratamento) {
			desenharLinha(`${item.nome} | ${formatarMoeda(item.totalReceitas)} | ${item.totalAtendimentos} atendimentos | ${item.totalPacientes} pacientes`);
		}
	}

	desenharTitulo("Receita por forma de pagamento");
	if (!porFormaPagamento.length) {
		desenharLinha("Nenhuma forma de pagamento encontrada.", { color: corSuave });
	} else {
		for (const item of porFormaPagamento) {
			desenharLinha(`${item.formaPagamento}: ${formatarMoeda(item.totalReceitas)} | ${item.totalMovimentacoes} movimentacoes | ${item.participacao}%`);
		}
	}

	desenharTitulo("Pacientes com maior receita registrada");
	for (const item of porPaciente) {
		desenharLinha(`${item.nome}: ${formatarMoeda(item.totalReceitas)} | ${item.totalAtendimentos} atendimentos`);
	}
	if (!porPaciente.length) desenharLinha("Nenhum paciente relacionado as receitas encontradas.", { color: corSuave });

	desenharTitulo(`Movimentacoes financeiras (${movimentacoes.length})`);
	const colunas = [
		{ titulo: "ID", x: margem, limite: 6 },
		{ titulo: "Data", x: margem + 34, limite: 10 },
		{ titulo: "Paciente", x: margem + 100, limite: 22 },
		{ titulo: "Tratamento", x: margem + 220, limite: 23 },
		{ titulo: "Pagamento", x: margem + 350, limite: 14 },
		{ titulo: "Valor", x: margem + 440, limite: 16 },
	];
	const desenharCabecalhoMovimentacoes = () => {
		pagina.drawRectangle({ x: margem, y: y - 4, width: largura, height: 16, color: corFundo });
		for (const coluna of colunas) {
			pagina.drawText(coluna.titulo, { x: coluna.x, y, size: 7, font: fonteBold, color: corEscura });
		}
		y -= 17;
	};
	garantirEspaco(28);
	desenharCabecalhoMovimentacoes();

	if (!movimentacoes.length) {
		desenharLinha("Nenhuma movimentacao encontrada.", { color: corSuave });
	} else {
		for (const item of movimentacoes) {
			const paginaAntesDaLinha = pagina;
			garantirEspaco(18);
			if (pagina !== paginaAntesDaLinha) desenharCabecalhoMovimentacoes();
			const dados = [
				String(item.mov_id ?? "-"),
				formatarData(item.data),
				item.paciente?.nome || "-",
				item.tratamento?.nome || "-",
				item.formaPagamento || "-",
				formatarMoeda(item.valor),
			];
			dados.forEach((valor, index) => {
				const coluna = colunas[index];
				pagina.drawText(encurtar(valor, coluna.limite), {
					x: coluna.x,
					y,
					size: 7,
					font: fonteNormal,
					color: corEscura,
				});
			});
			pagina.drawLine({
				start: { x: margem, y: y - 4 },
				end: { x: margem + largura, y: y - 4 },
				thickness: 0.3,
				color: corBorda,
			});
			y -= 14;
		}
	}

	const paginas = pdfDoc.getPages();
	paginas.forEach((paginaAtual, index) => {
		paginaAtual.drawText(`Pagina ${index + 1} de ${paginas.length}`, {
			x: margem,
			y: 25,
			size: 8,
			font: fonteNormal,
			color: corSuave,
		});
	});

	return Buffer.from(await pdfDoc.save());
}
