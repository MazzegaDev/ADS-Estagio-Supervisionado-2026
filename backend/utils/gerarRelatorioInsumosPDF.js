import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export async function gerarRelatorioInsumosPDF({
	filtros = {},
	indicadores = { totalInsumos: 0, totalUnidadesUtilizadas: 0, atendimentosComInsumos: 0, insumoMaisUtilizado: "Nenhum" },
	grafico = [],
	insumos = [],
}) {
	const pdfDoc = await PDFDocument.create();
	const fonteNormal = await pdfDoc.embedFont(StandardFonts.Helvetica);
	const fonteBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
	const pagina = pdfDoc.addPage([595.28, 841.89]);
	const margem = 40;
	const corEscura = rgb(0.25, 0.2, 0.2);
	const corSuave = rgb(0.52, 0.47, 0.43);
	const corPrimaria = rgb(0.55, 0.38, 0.36);
	const corSecundaria = rgb(0.95, 0.92, 0.9);
	const corVerde = rgb(0.14, 0.52, 0.3);

	const formatarData = (dataStr) => {
		if (!dataStr) return "—";
		const [ano, mes, dia] = String(dataStr).slice(0, 10).split("-");
		return ano && mes && dia ? `${dia}/${mes}/${ano}` : dataStr;
	};

	pagina.drawRectangle({ x: margem, y: 760, width: 515, height: 60, color: corSecundaria, borderColor: rgb(0.9, 0.86, 0.84), borderWidth: 1 });
	pagina.drawText("CLÍNICA PRO SAGE", { x: margem + 12, y: 800, size: 10, font: fonteBold, color: corPrimaria });
	pagina.drawText("Relatório de Insumos", { x: margem + 12, y: 782, size: 22, font: fonteBold, color: corEscura });
	pagina.drawText(`Emissão: ${new Date().toLocaleString("pt-BR")}`, { x: 350, y: 782, size: 8, font: fonteNormal, color: corSuave });
	pagina.drawText(`Período: ${filtros.dataInicio || "—"} até ${filtros.dataFim || "—"}`, { x: margem + 12, y: 760, size: 9, font: fonteNormal, color: corEscura });
	let y = 700;

	const cards = [
		{ label: "Insumos cadastrados", value: String(indicadores.totalInsumos ?? 0), color: corPrimaria },
		{ label: "Unidades usadas", value: String(indicadores.totalUnidadesUtilizadas ?? 0), color: corVerde },
		{ label: "Atendimentos", value: String(indicadores.atendimentosComInsumos ?? 0), color: corSuave },
		{ label: "Mais usado", value: String(indicadores.insumoMaisUtilizado || "Nenhum"), color: corEscura },
	];
	const cardWidth = 120;
	cards.forEach((card, index) => {
		const x = margem + index * (cardWidth + 10);
		pagina.drawRectangle({ x, y: y - 45, width: cardWidth, height: 45, color: rgb(1, 1, 1), borderColor: rgb(0.9, 0.86, 0.84), borderWidth: 1 });
		pagina.drawRectangle({ x, y: y - 2, width: cardWidth, height: 2, color: card.color });
		pagina.drawText(card.label, { x: x + 8, y: y - 24, size: 8, font: fonteNormal, color: corSuave });
		pagina.drawText(String(card.value).slice(0, 18), { x: x + 8, y: y - 40, size: 9, font: fonteBold, color: corEscura });
	});

y -= 80;
	pagina.drawText("Itens do relatório", { x: margem, y, size: 13, font: fonteBold, color: corEscura });

y -= 20;
	if (!insumos.length) {
		pagina.drawText("Nenhum insumo encontrado para os filtros aplicados.", { x: margem, y, size: 10, font: fonteNormal, color: corSuave });
	} else {
		const colunas = ["Insumo", "Qtd.", "Paciente", "Data"];
		const larguras = [170, 60, 170, 70];
		let xInicial = margem;
		colunas.forEach((coluna, idx) => {
			pagina.drawText(coluna, { x: xInicial, y, size: 8, font: fonteBold, color: corEscura });
			xInicial += larguras[idx];
		});
		y -= 16;
		for (const item of insumos.slice(0, 18)) {
			const textoInsumo = String(item.insumo?.nome || "—");
			const dados = [textoInsumo, String(item.quantidadeUtilizada ?? 0), item.paciente?.nome || "—", formatarData(item.dataUtilizacao)];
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
