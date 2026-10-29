import { StandardFonts, PDFDocument, rgb } from "pdf-lib";

export async function gerarRelatorioAtendimentosPDF({
	filtros = {},
	indicadores = { total: 0, concluidos: 0, emAndamento: 0, naoIniciados: 0, cancelados: 0 },
	grafico = [],
	atendimentos = [],
	nomesFiltros = {},
}) {
	const pdfDoc = await PDFDocument.create();
	const fonteNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
	const fonteBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

	// Dimensões A4
	const LARGURA_PAGINA = 595.28;
	const ALTURA_PAGINA = 841.89;
	const MARGEM_ESQ = 40;
	const MARGEM_DIR = 40;
	const MARGEM_INF = 45;
	const LARGURA_UTIL = LARGURA_PAGINA - MARGEM_ESQ - MARGEM_DIR; // 515.28

	// Cores da paleta da clínica
	const corPrimaria = rgb(0.545, 0.373, 0.357); // #8B5F5B
	const corPrimariaEscura = rgb(0.38, 0.24, 0.22);
	const corFundoCabecalho = rgb(0.96, 0.92, 0.91); // #F5EBE8
	const corBorda = rgb(0.918, 0.859, 0.843); // #EADBDB
	const corTextoEscuro = rgb(0.24, 0.21, 0.2); // #3D3532
	const corTextoSuave = rgb(0.51, 0.45, 0.43); // #82736E
	const corZebrada = rgb(0.99, 0.98, 0.98);
	const corBranco = rgb(1, 1, 1);

	// Cores de status
	const corVerde = rgb(0.18, 0.49, 0.2);
	const corAzul = rgb(0.15, 0.42, 0.65);
	const corAmbar = rgb(0.72, 0.45, 0.08);
	const corVermelho = rgb(0.78, 0.2, 0.2);

	let paginaAtual = pdfDoc.addPage([LARGURA_PAGINA, ALTURA_PAGINA]);
	let yAtual = ALTURA_PAGINA - 40;

	function formatarDataBR(dataStr) {
		if (!dataStr) return "—";
		const limpa = String(dataStr).slice(0, 10);
		const [ano, mes, dia] = limpa.split("-");
		return ano && mes && dia ? `${dia}/${mes}/${ano}` : limpa;
	}

	function textoTruncado(texto, larguraMax, fonte, tamanho) {
		const str = String(texto || "");
		if (fonte.widthOfTextAtSize(str, tamanho) <= larguraMax) return str;
		let sub = str;
		while (sub.length > 0 && fonte.widthOfTextAtSize(sub + "...", tamanho) > larguraMax) {
			sub = sub.slice(0, -1);
		}
		return sub ? sub + "..." : "";
	}

	function adicionarNovaPagina() {
		paginaAtual = pdfDoc.addPage([LARGURA_PAGINA, ALTURA_PAGINA]);
		yAtual = ALTURA_PAGINA - 40;
		desenharCabecalhoCompacto();
	}

	function desenharCabecalhoCompacto() {
		paginaAtual.drawText("Clínica Pro SAGE · Relatório de Atendimentos", {
			x: MARGEM_ESQ,
			y: yAtual,
			size: 9,
			font: fonteBold,
			color: corPrimaria,
		});

		paginaAtual.drawLine({
			start: { x: MARGEM_ESQ, y: yAtual - 6 },
			end: { x: MARGEM_ESQ + LARGURA_UTIL, y: yAtual - 6 },
			thickness: 0.8,
			color: corBorda,
		});

		yAtual -= 22;
	}

	// ==========================================
	// 1. CABEÇALHO PRINCIPAL
	// ==========================================
	paginaAtual.drawRectangle({
		x: MARGEM_ESQ,
		y: yAtual - 42,
		width: LARGURA_UTIL,
		height: 48,
		color: corFundoCabecalho,
		borderColor: corBorda,
		borderWidth: 1,
	});

	paginaAtual.drawText("CLÍNICA PRO SAGE", {
		x: MARGEM_ESQ + 14,
		y: yAtual - 14,
		size: 8,
		font: fonteBold,
		color: corPrimaria,
	});

	paginaAtual.drawText("Relatório de Atendimentos", {
		x: MARGEM_ESQ + 14,
		y: yAtual - 32,
		size: 16,
		font: fonteBold,
		color: corTextoEscuro,
	});

	const agora = new Date();
	const dataGeracao = agora.toLocaleDateString("pt-BR", {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
	});
	const horaGeracao = agora.toLocaleTimeString("pt-BR", {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});
	const textoGeracao = `Emissão: ${dataGeracao} às ${horaGeracao}`;
	const largTextoGeracao = fonteNormal.widthOfTextAtSize(textoGeracao, 8);

	paginaAtual.drawText(textoGeracao, {
		x: MARGEM_ESQ + LARGURA_UTIL - largTextoGeracao - 14,
		y: yAtual - 24,
		size: 8,
		font: fonteNormal,
		color: corTextoSuave,
	});

	yAtual -= 56;

	// ==========================================
	// 2. PARÂMETROS / FILTROS CONSULTADOS
	// ==========================================
	paginaAtual.drawRectangle({
		x: MARGEM_ESQ,
		y: yAtual - 48,
		width: LARGURA_UTIL,
		height: 48,
		color: corZebrada,
		borderColor: corBorda,
		borderWidth: 0.8,
	});

	const periodoTexto =
		filtros.dataInicio && filtros.dataFim
			? `${formatarDataBR(filtros.dataInicio)} até ${formatarDataBR(filtros.dataFim)}`
			: filtros.dataInicio
			? `A partir de ${formatarDataBR(filtros.dataInicio)}`
			: filtros.dataFim
			? `Até ${formatarDataBR(filtros.dataFim)}`
			: "Todos os períodos cadastrados";

	const pacienteTexto = nomesFiltros.paciente || "Todos os pacientes considerados";
	const tratamentoTexto = nomesFiltros.tratamento || "Todos os tratamentos considerados";
	const statusTexto = nomesFiltros.status || "Todos os status considerados";

	const largColFiltro = LARGURA_UTIL / 2;

	// Coluna 1
	paginaAtual.drawText("Período:", {
		x: MARGEM_ESQ + 10,
		y: yAtual - 16,
		size: 8,
		font: fonteBold,
		color: corTextoSuave,
	});
	paginaAtual.drawText(textoTruncado(periodoTexto, largColFiltro - 60, fonteNormal, 8), {
		x: MARGEM_ESQ + 55,
		y: yAtual - 16,
		size: 8,
		font: fonteNormal,
		color: corTextoEscuro,
	});

	paginaAtual.drawText("Paciente:", {
		x: MARGEM_ESQ + 10,
		y: yAtual - 34,
		size: 8,
		font: fonteBold,
		color: corTextoSuave,
	});
	paginaAtual.drawText(textoTruncado(pacienteTexto, largColFiltro - 60, fonteNormal, 8), {
		x: MARGEM_ESQ + 55,
		y: yAtual - 34,
		size: 8,
		font: fonteNormal,
		color: corTextoEscuro,
	});

	// Coluna 2
	paginaAtual.drawText("Tratamento:", {
		x: MARGEM_ESQ + largColFiltro + 10,
		y: yAtual - 16,
		size: 8,
		font: fonteBold,
		color: corTextoSuave,
	});
	paginaAtual.drawText(textoTruncado(tratamentoTexto, largColFiltro - 70, fonteNormal, 8), {
		x: MARGEM_ESQ + largColFiltro + 68,
		y: yAtual - 16,
		size: 8,
		font: fonteNormal,
		color: corTextoEscuro,
	});

	paginaAtual.drawText("Status:", {
		x: MARGEM_ESQ + largColFiltro + 10,
		y: yAtual - 34,
		size: 8,
		font: fonteBold,
		color: corTextoSuave,
	});
	paginaAtual.drawText(textoTruncado(statusTexto, largColFiltro - 70, fonteNormal, 8), {
		x: MARGEM_ESQ + largColFiltro + 68,
		y: yAtual - 34,
		size: 8,
		font: fonteNormal,
		color: corTextoEscuro,
	});

	yAtual -= 60;

	// ==========================================
	// 3. INDICADORES (4 STATUS)
	// ==========================================
	const itensIndicador = [
		{ rotulo: "Concluídos", valor: indicadores.concluidos, cor: corVerde },
		{ rotulo: "Em andamento", valor: indicadores.emAndamento, cor: corAzul },
		{ rotulo: "Não iniciados", valor: indicadores.naoIniciados, cor: corAmbar },
		{ rotulo: "Cancelados", valor: indicadores.cancelados, cor: corVermelho },
	];

	const espacoGap = 8;
	const largCard = (LARGURA_UTIL - espacoGap * 3) / 4;
	const altCard = 42;

	itensIndicador.forEach((ind, i) => {
		const xCard = MARGEM_ESQ + i * (largCard + espacoGap);
		paginaAtual.drawRectangle({
			x: xCard,
			y: yAtual - altCard,
			width: largCard,
			height: altCard,
			color: corBranco,
			borderColor: corBorda,
			borderWidth: 1,
		});

		// Faixa colorida no topo do card
		paginaAtual.drawRectangle({
			x: xCard,
			y: yAtual - 3,
			width: largCard,
			height: 3,
			color: ind.cor,
		});

		paginaAtual.drawText(ind.rotulo, {
			x: xCard + 8,
			y: yAtual - 16,
			size: 8,
			font: fonteNormal,
			color: corTextoSuave,
		});

		paginaAtual.drawText(String(ind.valor ?? 0), {
			x: xCard + 8,
			y: yAtual - 34,
			size: 15,
			font: fonteBold,
			color: ind.cor,
		});
	});

	yAtual -= altCard + 16;

	// ==========================================
	// 4. GRÁFICO DE CONCLUÍDOS POR PERÍODO
	// ==========================================
	paginaAtual.drawText("Atendimentos Concluídos no Período", {
		x: MARGEM_ESQ,
		y: yAtual,
		size: 11,
		font: fonteBold,
		color: corTextoEscuro,
	});

	yAtual -= 12;

	const altGrafico = 70;
	const yBaseGrafico = yAtual - altGrafico + 16;

	paginaAtual.drawRectangle({
		x: MARGEM_ESQ,
		y: yAtual - altGrafico,
		width: LARGURA_UTIL,
		height: altGrafico,
		color: corBranco,
		borderColor: corBorda,
		borderWidth: 0.8,
	});

	const dadosGrafico = Array.isArray(grafico) ? grafico : [];
	const maxGrafico = Math.max(1, ...dadosGrafico.map((d) => Number(d.total || 0)));

	if (dadosGrafico.length === 0 || maxGrafico === 0) {
		paginaAtual.drawText("Nenhum atendimento concluído encontrado para os filtros selecionados.", {
			x: MARGEM_ESQ + 20,
			y: yAtual - 38,
			size: 9,
			font: fonteNormal,
			color: corTextoSuave,
		});
	} else {
		// Linha de base do gráfico
		paginaAtual.drawLine({
			start: { x: MARGEM_ESQ + 15, y: yBaseGrafico },
			end: { x: MARGEM_ESQ + LARGURA_UTIL - 15, y: yBaseGrafico },
			thickness: 0.8,
			color: corBorda,
		});

		const largAreaGrafico = LARGURA_UTIL - 40;
		const qtdItens = Math.min(dadosGrafico.length, 30);
		// Amostra se houver muitos dados para caber na folha
		const passo = Math.ceil(dadosGrafico.length / qtdItens);
		const dadosExibicao = [];
		for (let i = 0; i < dadosGrafico.length; i += passo) {
			dadosExibicao.push(dadosGrafico[i]);
		}

		const largSlot = largAreaGrafico / dadosExibicao.length;
		const largBarra = Math.max(4, Math.min(18, largSlot * 0.55));
		const altMaxBarra = altGrafico - 34;

		dadosExibicao.forEach((item, idx) => {
			const xCentro = MARGEM_ESQ + 20 + idx * largSlot + largSlot / 2;
			const valor = Number(item.total || 0);
			const altBarra = (valor / maxGrafico) * altMaxBarra;
			const xBarra = xCentro - largBarra / 2;

			if (altBarra > 0) {
				paginaAtual.drawRectangle({
					x: xBarra,
					y: yBaseGrafico,
					width: largBarra,
					height: altBarra,
					color: corPrimaria,
				});

				// Rótulo do valor acima da barra
				const txtValor = String(valor);
				const largTxtVal = fonteBold.widthOfTextAtSize(txtValor, 7);
				paginaAtual.drawText(txtValor, {
					x: xCentro - largTxtVal / 2,
					y: yBaseGrafico + altBarra + 2,
					size: 7,
					font: fonteBold,
					color: corPrimariaEscura,
				});
			}

			// Rótulo da data abaixo da base
			const txtRotulo = item.rotulo || "";
			const largTxtRot = fonteNormal.widthOfTextAtSize(txtRotulo, 6.5);
			paginaAtual.drawText(txtRotulo, {
				x: xCentro - largTxtRot / 2,
				y: yBaseGrafico - 10,
				size: 6.5,
				font: fonteNormal,
				color: corTextoSuave,
			});
		});
	}

	yAtual -= altGrafico + 18;

	// ==========================================
	// 5. TABELA DETALHADA DE ATENDIMENTOS
	// ==========================================
	const colunas = [
		{ id: "id", rotulo: "ID", x: MARGEM_ESQ + 6, larg: 30, alinhamento: "esq" },
		{ id: "data", rotulo: "Data/Hora", x: MARGEM_ESQ + 38, larg: 80, alinhamento: "esq" },
		{ id: "paciente", rotulo: "Paciente", x: MARGEM_ESQ + 120, larg: 125, alinhamento: "esq" },
		{ id: "tratamento", rotulo: "Tratamento", x: MARGEM_ESQ + 248, larg: 125, alinhamento: "esq" },
		{ id: "profissional", rotulo: "Profissional", x: MARGEM_ESQ + 375, larg: 80, alinhamento: "esq" },
		{ id: "status", rotulo: "Status", x: MARGEM_ESQ + 457, larg: 52, alinhamento: "esq" },
	];

	function desenharCabecalhoTabela() {
		paginaAtual.drawRectangle({
			x: MARGEM_ESQ,
			y: yAtual - 18,
			width: LARGURA_UTIL,
			height: 18,
			color: corFundoCabecalho,
			borderColor: corBorda,
			borderWidth: 0.8,
		});

		colunas.forEach((col) => {
			paginaAtual.drawText(col.rotulo, {
				x: col.x,
				y: yAtual - 12,
				size: 7.5,
				font: fonteBold,
				color: corTextoEscuro,
			});
		});

		yAtual -= 18;
	}

	paginaAtual.drawText(`Atendimentos (${atendimentos.length} encontrados)`, {
		x: MARGEM_ESQ,
		y: yAtual,
		size: 11,
		font: fonteBold,
		color: corTextoEscuro,
	});

	yAtual -= 12;
	desenharCabecalhoTabela();

	const altLinha = 18;

	if (atendimentos.length === 0) {
		paginaAtual.drawRectangle({
			x: MARGEM_ESQ,
			y: yAtual - 24,
			width: LARGURA_UTIL,
			height: 24,
			color: corZebrada,
			borderColor: corBorda,
			borderWidth: 0.8,
		});
		paginaAtual.drawText("Nenhum atendimento corresponde aos filtros aplicados.", {
			x: MARGEM_ESQ + 10,
			y: yAtual - 16,
			size: 8.5,
			font: fonteNormal,
			color: corTextoSuave,
		});
		yAtual -= 28;
	} else {
		for (let i = 0; i < atendimentos.length; i++) {
			const item = atendimentos[i];

			if (yAtual - altLinha < MARGEM_INF) {
				adicionarNovaPagina();
				desenharCabecalhoTabela();
			}

			const isPar = i % 2 === 0;
			paginaAtual.drawRectangle({
				x: MARGEM_ESQ,
				y: yAtual - altLinha,
				width: LARGURA_UTIL,
				height: altLinha,
				color: isPar ? corBranco : corZebrada,
				borderColor: corBorda,
				borderWidth: 0.4,
			});

			const idStr = `#${item.ate_id}`;
			const dataStr = `${formatarDataBR(item.ate_data)}${item.ate_horarioInicio ? ` ${item.ate_horarioInicio}` : ""}`;
			const pacienteStr = item.paciente?.nome || "—";
			const tratamentoStr = item.tratamento?.nome || "—";
			const profissionalStr = item.profissional?.nome || "—";
			const statusStr = item.status_apresentado || item.ate_status || "—";

			const yTexto = yAtual - 12;

			paginaAtual.drawText(textoTruncado(idStr, 28, fonteNormal, 7.5), {
				x: colunas[0].x,
				y: yTexto,
				size: 7.5,
				font: fonteNormal,
				color: corTextoSuave,
			});

			paginaAtual.drawText(textoTruncado(dataStr, 76, fonteNormal, 7.5), {
				x: colunas[1].x,
				y: yTexto,
				size: 7.5,
				font: fonteNormal,
				color: corTextoEscuro,
			});

			paginaAtual.drawText(textoTruncado(pacienteStr, 120, fonteBold, 7.5), {
				x: colunas[2].x,
				y: yTexto,
				size: 7.5,
				font: fonteBold,
				color: corTextoEscuro,
			});

			paginaAtual.drawText(textoTruncado(tratamentoStr, 120, fonteNormal, 7.5), {
				x: colunas[3].x,
				y: yTexto,
				size: 7.5,
				font: fonteNormal,
				color: corTextoEscuro,
			});

			paginaAtual.drawText(textoTruncado(profissionalStr, 76, fonteNormal, 7.5), {
				x: colunas[4].x,
				y: yTexto,
				size: 7.5,
				font: fonteNormal,
				color: corTextoEscuro,
			});

			// Cor de status personalizada no PDF
			let corPill = corTextoSuave;
			if (statusStr === "Concluído") corPill = corVerde;
			else if (statusStr === "Em andamento") corPill = corAzul;
			else if (statusStr === "Não iniciado") corPill = corAmbar;
			else if (statusStr === "Cancelado") corPill = corVermelho;

			paginaAtual.drawText(textoTruncado(statusStr, 50, fonteBold, 7.5), {
				x: colunas[5].x,
				y: yTexto,
				size: 7.5,
				font: fonteBold,
				color: corPill,
			});

			yAtual -= altLinha;
		}
	}

	// ==========================================
	// 6. NUMERAÇÃO DE PÁGINAS E RODAPÉ
	// ==========================================
	const totalPaginas = pdfDoc.getPageCount();
	const paginas = pdfDoc.getPages();

	paginas.forEach((pg, index) => {
		const numPaginaTexto = `Página ${index + 1} de ${totalPaginas}`;
		const largNumPagina = fonteNormal.widthOfTextAtSize(numPaginaTexto, 8);

		pg.drawLine({
			start: { x: MARGEM_ESQ, y: MARGEM_INF - 8 },
			end: { x: MARGEM_ESQ + LARGURA_UTIL, y: MARGEM_INF - 8 },
			thickness: 0.6,
			color: corBorda,
		});

		pg.drawText("Clínica Pro SAGE · Sistema de Gestão Estética", {
			x: MARGEM_ESQ,
			y: MARGEM_INF - 18,
			size: 7.5,
			font: fonteNormal,
			color: corTextoSuave,
		});

		pg.drawText(numPaginaTexto, {
			x: MARGEM_ESQ + LARGURA_UTIL - largNumPagina,
			y: MARGEM_INF - 18,
			size: 7.5,
			font: fonteNormal,
			color: corTextoSuave,
		});
	});

	return await pdfDoc.save();
}
