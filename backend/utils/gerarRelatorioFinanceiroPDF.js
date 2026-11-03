import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function gerarRelatorioFinanceiroPDF({
	filtros = {},
	indicadores = { total: 0, totalReceitas: 0, totalDespesas: 0, saldoPeriodo: 0, pendentes: 0 },
	grafico = [],
	movimentacoes = [],
}) {
	const pdfDoc = await PDFDocument.create();
	const fonteNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
	const fonteBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
	const pagina = pdfDoc.addPage([595.28, 841.89]);
	let y = 790;
	const margem = 40;
	const corEscura = rgb(0.25, 0.2, 0.2);
	const corSuave = rgb(0.52, 0.47, 0.43);
	const corPrimaria = rgb(0.55, 0.38, 0.36);
	const corSecundaria = rgb(0.95, 0.92, 0.9);
	const corVerde = rgb(0.14, 0.52, 0.3);
	const corVermelha = rgb(0.7, 0.18, 0.18);

	const formatarData = (dataStr) => {
		if (!dataStr) return "—";
		const [ano, mes, dia] = String(dataStr).slice(0, 10).split("-");
		return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataStr;
	};

	const formatarMoeda = (valor) => `R$ ${Number(valor || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

	const periodo = filtros.dataInicio || filtros.dataFim
		? `${formatarData(filtros.dataInicio)} até ${formatarData(filtros.dataFim)}`
		: "Todos os períodos";

	pagina.drawRectangle({ x: margem, y: 760, width: 515, height: 60, color: corSecundaria, borderColor: rgb(0.9, 0.86, 0.84), borderWidth: 1 });
	pagina.drawText("CLÍNICA PRO SAGE", { x: margem + 12, y: 800, size: 10, font: fonteBold, color: corPrimaria });
	pagina.drawText("Relatório Financeiro", { x: margem + 12, y: 782, size: 22, font: fonteBold, color: corEscura });
	pagina.drawText(`Emissão: ${new Date().toLocaleString("pt-BR")}`, { x: 360, y: 782, size: 8, font: fonteNormal, color: corSuave });
	pagina.drawText(`Período: ${periodo}`, { x: margem + 12, y: 760, size: 9, font: fonteNormal, color: corEscura });

y = 710;

	const cards = [
		{ label: "Receitas", value: formatarMoeda(indicadores.totalReceitas), color: corVerde },
		{ label: "Despesas", value: formatarMoeda(indicadores.totalDespesas), color: corSuave },
		{ label: "Saldo", value: formatarMoeda(indicadores.saldoPeriodo), color: corPrimaria },
		{ label: "Pendentes", value: String(indicadores.pendentes ?? 0), color: corVermelha },
	];
	const cardWidth = 120;
	cards.forEach((card, index) => {
		const x = margem + index * (cardWidth + 10);
		pagina.drawRectangle({ x, y: y - 45, width: cardWidth, height: 45, color: rgb(1, 1, 1), borderColor: rgb(0.9, 0.86, 0.84), borderWidth: 1 });
		pagina.drawRectangle({ x, y: y - 2, width: cardWidth, height: 2, color: card.color });
		pagina.drawText(card.label, { x: x + 8, y: y - 24, size: 8, font: fonteNormal, color: corSuave });
		pagina.drawText(card.value, { x: x + 8, y: y - 40, size: 10, font: fonteBold, color: corEscura });
	});

y -= 75;

	const linhas = [
		`Filtros: ${filtros.tipoMovimentacao || "todos"} | ${filtros.statusFinanceiro || "todos"} | ${filtros.idPaciente ? `Paciente ${filtros.idPaciente}` : "Todos os pacientes"}`,
		`Gráfico: ${grafico.length} pontos de receita`,
		`Movimentações: ${movimentacoes.length}`,
	];
	linhas.forEach((linha) => {
		pagina.drawText(linha, { x: margem, y, size: 9, font: fonteNormal, color: corEscura });
		y -= 16;
	});

y -= 20;

	pagina.drawText("Movimentações", { x: margem, y, size: 13, font: fonteBold, color: corEscura });

y -= 20;

	if (!movimentacoes.length) {
		pagina.drawText("Nenhuma movimentação encontrada para os filtros aplicados.", {
			x: margem,
			y,
			size: 10,
			font: fonteNormal,
			color: corSuave,
		});
	} else {
		const colunas = ["ID", "Data", "Paciente", "Valor", "Status"];
		const larguras = [40, 70, 170, 90, 90];
		let xInicial = margem;
		colunas.forEach((coluna, idx) => {
			pagina.drawText(coluna, { x: xInicial, y, size: 8, font: fonteBold, color: corEscura });
			xInicial += larguras[idx];
		});
	
y -= 16;
		for (const item of movimentacoes.slice(0, 14)) {
			const paciente = item.paciente?.nome || "—";
			const status = item.status || "Recebido";
			const valor = formatarMoeda(item.valor);
			const dados = [String(item.mov_id ?? item.id ?? "—"), formatarData(item.data), paciente, valor, status];
			let x = margem;
			for (let i = 0; i < dados.length; i += 1) {
				pagina.drawText(String(dados[i]).slice(0, 20), { x, y, size: 8, font: fonteNormal, color: corEscura });
				x += larguras[i];
			}
			y -= 14;
			if (y < 80) break;
		}
	}

	const pdfBytes = await pdfDoc.save();
	return Buffer.from(pdfBytes);
}
