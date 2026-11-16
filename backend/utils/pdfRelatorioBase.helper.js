import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const PAGE_WIDTH = 841.89;
const PAGE_HEIGHT = 595.28;
const MARGIN = 32;
const TABLE_WIDTH = PAGE_WIDTH - MARGIN * 2;
const CONTENT_BOTTOM = 42;
const CELL_PADDING_X = 6;
const CELL_PADDING_Y = 5;
const FONT_SIZE = 8;
const LINE_HEIGHT = 11;
const FOOTER_COLOR = rgb(0.51, 0.45, 0.43);
const PRIMARY_COLOR = rgb(0.545, 0.373, 0.357);
const SECONDARY_COLOR = rgb(0.725, 0.51, 0.49);
const BORDER_COLOR = rgb(0.918, 0.859, 0.843);
const HEADER_BACKGROUND = rgb(0.96, 0.92, 0.91);
const ZEBRA_BACKGROUND = rgb(0.99, 0.98, 0.98);
const DARK_TEXT = rgb(0.24, 0.21, 0.2);
const WIN_ANSI_EXTENDED = new Set([
	"€", "‚", "ƒ", "„", "…", "†", "‡", "ˆ", "‰", "Š", "‹", "Œ", "Ž",
	"‘", "’", "“", "”", "•", "˜", "™", "š", "›", "œ", "ž", "Ÿ",
]);

export function sanitizarTextoPDF(valor) {
	const texto = String(valor ?? "—")
		.normalize("NFC")
		.replace(/\r\n?/g, "\n")
		.replace(/[\u2014\u2013\u2212]/g, "-")
		.replace(/\u2026/g, "...")
		.replace(/\u2022/g, "-")
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/[\u201c\u201d]/g, '"')
		.replace(/\u00a0/g, " ")
		.replace(/\t/g, " ");
	const suportado = Array.from(texto, (caractere) => {
		const codigo = caractere.codePointAt(0);
		if (caractere === "\n") return "\n";
		if ((codigo >= 0x20 && codigo <= 0x7e)
			|| (codigo >= 0xa0 && codigo <= 0xff)
			|| WIN_ANSI_EXTENDED.has(caractere)) {
			return caractere;
		}
		return " ";
	}).join("");
	return suportado
		.replace(/[ ]{2,}/g, " ")
		.replace(/ *\n */g, "\n")
		.trim() || "-";
}

export function formatarDataPDF(valor) {
	if (!valor) return "—";
	if (valor instanceof Date) {
		if (Number.isNaN(valor.getTime())) return "—";
		const dia = String(valor.getDate()).padStart(2, "0");
		const mes = String(valor.getMonth() + 1).padStart(2, "0");
		const ano = valor.getFullYear();
		return `${dia}/${mes}/${ano}`;
	}
	const str = String(valor).slice(0, 10);
	if (str === "Invalid Da" || str.includes("NaN")) return "—";
	const partes = str.split("-");
	return partes.length === 3 && partes.every((p) => p && !Number.isNaN(Number(p)))
		? `${partes[2]}/${partes[1]}/${partes[0]}`
		: str;
}

export function formatarPeriodoPDF(dataInicio, dataFim) {
	if (dataInicio && dataFim) {
		return `${formatarDataPDF(dataInicio)} a ${formatarDataPDF(dataFim)}`;
	}
	if (dataInicio) return `A partir de ${formatarDataPDF(dataInicio)}`;
	if (dataFim) return `Até ${formatarDataPDF(dataFim)}`;
	return "Todos os períodos";
}

export async function gerarPDFRelatorioBase({
	titulo,
	filtros = [],
	indicadores = [],
	secoes = [],
	colunas = [],
	registros = [],
	mensagemVazia = "Nenhum registro encontrado para os filtros aplicados.",
}) {
	const pdf = await PDFDocument.create();
	pdf.setTitle(sanitizarTextoPDF(titulo));
	pdf.setAuthor("SAGE - Sistema de Gestão de Clínicas Estéticas");
	const fonteNormal = await pdf.embedFont(StandardFonts.Helvetica);
	const fonteNegrito = await pdf.embedFont(StandardFonts.HelveticaBold);
	const geradoEm = new Date();
	const dataGeracao = geradoEm.toLocaleDateString("pt-BR");
	const horaGeracao = geradoEm.toLocaleTimeString("pt-BR", {
		hour: "2-digit",
		minute: "2-digit",
	});
	const textoGeracao = `Gerado em ${dataGeracao} ${horaGeracao}`;
	const largurasColunas = calcularLarguras(colunas);
	let pagina;
	let y;

	function desenharTexto(texto, x, posY, fonte, tamanho, cor) {
		pagina.drawText(sanitizarTextoPDF(texto), {
			x,
			y: posY,
			font: fonte,
			size: tamanho,
			color: cor,
		});
	}

	function desenharCabecalhoTabela() {
		const alturasTexto = colunas.map((coluna, indice) =>
			quebrarTexto(coluna.rotulo, largurasColunas[indice] - CELL_PADDING_X * 2, fonteNegrito, 7.5).length,
		);
		const altura = Math.max(19, Math.max(1, ...alturasTexto) * 9 + 8);
		pagina.drawRectangle({
			x: MARGIN,
			y: y - altura,
			width: TABLE_WIDTH,
			height: altura,
			color: HEADER_BACKGROUND,
			borderColor: BORDER_COLOR,
			borderWidth: 0.8,
		});
		let x = MARGIN;
		colunas.forEach((coluna, indice) => {
			const linhas = quebrarTexto(
				coluna.rotulo,
				largurasColunas[indice] - CELL_PADDING_X * 2,
				fonteNegrito,
				7.5,
			);
			linhas.forEach((linha, linhaIndice) => {
				desenharTexto(linha, x + CELL_PADDING_X, y - 12 - linhaIndice * 9, fonteNegrito, 7.5, DARK_TEXT);
			});
			x += largurasColunas[indice];
		});
		y -= altura;
	}

	function criarPaginaCompacta(repetirCabecalhoTabela = true) {
		pagina = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
		y = PAGE_HEIGHT - MARGIN;
		desenharTexto(`SAGE - ${titulo}`, MARGIN, y, fonteNegrito, 9, PRIMARY_COLOR);
		const larguraGeracao = fonteNormal.widthOfTextAtSize(sanitizarTextoPDF(textoGeracao), 8);
		desenharTexto(textoGeracao, PAGE_WIDTH - MARGIN - larguraGeracao, y, fonteNormal, 8, FOOTER_COLOR);
		pagina.drawLine({
			start: { x: MARGIN, y: y - 6 },
			end: { x: PAGE_WIDTH - MARGIN, y: y - 6 },
			thickness: 0.8,
			color: BORDER_COLOR,
		});
		y -= 20;
		if (repetirCabecalhoTabela) desenharCabecalhoTabela();
	}

	function criarPaginaInicial() {
		pagina = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
		y = PAGE_HEIGHT - MARGIN;
		pagina.drawRectangle({
			x: MARGIN,
			y: y - 50,
			width: TABLE_WIDTH,
			height: 50,
			color: HEADER_BACKGROUND,
			borderColor: BORDER_COLOR,
			borderWidth: 1,
		});
		desenharTexto(
			"SAGE - Sistema de Gestão de Clínicas Estéticas",
			MARGIN + 12,
			y - 16,
			fonteNegrito,
			9,
			PRIMARY_COLOR,
		);
		desenharTexto(titulo, MARGIN + 12, y - 37, fonteNegrito, 16, DARK_TEXT);
		const larguraGeracao = fonteNormal.widthOfTextAtSize(sanitizarTextoPDF(textoGeracao), 8);
		desenharTexto(
			textoGeracao,
			PAGE_WIDTH - MARGIN - larguraGeracao - 12,
			y - 16,
			fonteNormal,
			8,
			FOOTER_COLOR,
		);
		y -= 62;

		if (filtros.length) {
			desenharTexto("Filtros aplicados", MARGIN, y, fonteNegrito, 9, DARK_TEXT);
			y -= 14;
			for (const filtro of filtros) {
				const texto = `${filtro.rotulo}: ${filtro.valor}`;
				const linhas = quebrarTexto(texto, TABLE_WIDTH - 8, fonteNormal, 8);
				for (const linha of linhas) {
					desenharTexto(linha, MARGIN + 4, y, fonteNormal, 8, FOOTER_COLOR);
					y -= 11;
				}
			}
			y -= 3;
		}

		if (indicadores.length) {
			desenharTexto("Indicadores", MARGIN, y, fonteNegrito, 9, DARK_TEXT);
			y -= 12;
			for (let inicio = 0; inicio < indicadores.length; inicio += 4) {
				const grupo = indicadores.slice(inicio, inicio + 4);
				const gap = 8;
				const larguraCard = (TABLE_WIDTH - gap * (grupo.length - 1)) / grupo.length;
				const alturaCard = 38;
				grupo.forEach((indicador, indice) => {
					const x = MARGIN + indice * (larguraCard + gap);
					pagina.drawRectangle({
						x,
						y: y - alturaCard,
						width: larguraCard,
						height: alturaCard,
						color: rgb(1, 1, 1),
						borderColor: BORDER_COLOR,
						borderWidth: 0.8,
					});
					pagina.drawRectangle({
						x,
						y: y - 2,
						width: larguraCard,
						height: 2,
						color: indice % 2 === 0 ? PRIMARY_COLOR : SECONDARY_COLOR,
					});
					desenharTexto(indicador.rotulo, x + 7, y - 14, fonteNormal, 7.5, FOOTER_COLOR);
					desenharTexto(indicador.valor, x + 7, y - 30, fonteNegrito, 10, DARK_TEXT);
				});
				y -= alturaCard + 7;
			}
		}
	}

	function desenharLinhaRegistro(registro, indice) {
		const linhasPorColuna = colunas.map((coluna, colunaIndice) => quebrarTexto(
			registro[coluna.chave],
			largurasColunas[colunaIndice] - CELL_PADDING_X * 2,
			fonteNormal,
			FONT_SIZE,
		));
		const totalLinhas = Math.max(1, ...linhasPorColuna.map((linhas) => linhas.length));
		let linhaAtual = 0;

		while (linhaAtual < totalLinhas) {
			const linhasDisponiveis = Math.floor(
				(y - CONTENT_BOTTOM - CELL_PADDING_Y * 2) / LINE_HEIGHT,
			);
			if (linhasDisponiveis < 1) {
				criarPaginaCompacta();
				continue;
			}
			const quantidadeLinhas = Math.min(linhasDisponiveis, totalLinhas - linhaAtual);
			const altura = quantidadeLinhas * LINE_HEIGHT + CELL_PADDING_Y * 2;
			pagina.drawRectangle({
				x: MARGIN,
				y: y - altura,
				width: TABLE_WIDTH,
				height: altura,
				color: indice % 2 === 0 ? rgb(1, 1, 1) : ZEBRA_BACKGROUND,
				borderColor: BORDER_COLOR,
				borderWidth: 0.35,
			});
			let x = MARGIN;
			colunas.forEach((coluna, colunaIndice) => {
				const linhas = linhasPorColuna[colunaIndice].slice(linhaAtual, linhaAtual + quantidadeLinhas);
				linhas.forEach((linha, linhaIndice) => {
					desenharTexto(
						linha,
						x + CELL_PADDING_X,
						y - CELL_PADDING_Y - FONT_SIZE - linhaIndice * LINE_HEIGHT,
						fonteNormal,
						FONT_SIZE,
						DARK_TEXT,
					);
				});
				x += largurasColunas[colunaIndice];
			});
			y -= altura;
			linhaAtual += quantidadeLinhas;
			if (linhaAtual < totalLinhas) criarPaginaCompacta();
		}
	}

	criarPaginaInicial();
	for (const secao of secoes) {
		if (y - 14 < CONTENT_BOTTOM) criarPaginaCompacta(false);
		desenharTexto(secao.titulo, MARGIN, y, fonteNegrito, 9, DARK_TEXT);
		y -= 13;
		for (const linha of secao.linhas || []) {
			const linhas = quebrarTexto(linha, TABLE_WIDTH - 8, fonteNormal, 8);
			for (const texto of linhas) {
				if (y - 11 < CONTENT_BOTTOM) criarPaginaCompacta(false);
				desenharTexto(texto, MARGIN + 4, y, fonteNormal, 8, FOOTER_COLOR);
				y -= 11;
			}
		}
		y -= 3;
	}

	if (y - 13 < CONTENT_BOTTOM) criarPaginaCompacta(false);
	desenharTexto(`Registros detalhados (${registros.length})`, MARGIN, y, fonteNegrito, 10, DARK_TEXT);
	y -= 13;
	desenharCabecalhoTabela();

	if (!registros.length) {
		const altura = 22;
		if (y - altura < CONTENT_BOTTOM) criarPaginaCompacta();
		pagina.drawRectangle({
			x: MARGIN,
			y: y - altura,
			width: TABLE_WIDTH,
			height: altura,
			color: ZEBRA_BACKGROUND,
			borderColor: BORDER_COLOR,
			borderWidth: 0.35,
		});
		desenharTexto(mensagemVazia, MARGIN + CELL_PADDING_X, y - 15, fonteNormal, FONT_SIZE, DARK_TEXT);
		y -= altura;
	} else {
		registros.forEach((registro, indice) => desenharLinhaRegistro(registro, indice));
	}

	const paginas = pdf.getPages();
	paginas.forEach((paginaAtual, indice) => {
		paginaAtual.drawLine({
			start: { x: MARGIN, y: 30 },
			end: { x: PAGE_WIDTH - MARGIN, y: 30 },
			thickness: 0.6,
			color: BORDER_COLOR,
		});
		const numeracao = `Página ${indice + 1} de ${paginas.length}`;
		const larguraNumeracao = fonteNormal.widthOfTextAtSize(numeracao, 8);
		paginaAtual.drawText(numeracao, {
			x: PAGE_WIDTH - MARGIN - larguraNumeracao,
			y: 17,
			size: 8,
			font: fonteNormal,
			color: FOOTER_COLOR,
		});
		paginaAtual.drawText("SAGE - Sistema de Gestão de Clínicas Estéticas", {
			x: MARGIN,
			y: 17,
			size: 8,
			font: fonteNormal,
			color: FOOTER_COLOR,
		});
	});

	return Buffer.from(await pdf.save());
}

function calcularLarguras(colunas) {
	const largurasIndicadas = colunas.map((coluna) => Number(coluna.largura) || 1);
	const soma = largurasIndicadas.reduce((total, largura) => total + largura, 0);
	return largurasIndicadas.map((largura) => (largura / soma) * TABLE_WIDTH);
}

function quebrarTexto(valor, larguraMaxima, fonte, tamanho) {
	const texto = sanitizarTextoPDF(valor);
	const linhas = [];
	for (const paragrafo of texto.split("\n")) {
		const palavras = paragrafo.split(/\s+/).filter(Boolean);
		if (!palavras.length) {
			linhas.push("");
			continue;
		}
		let linha = "";
		for (const palavra of palavras) {
			const pedacos = dividirPalavra(palavra, larguraMaxima, fonte, tamanho);
			for (const pedaco of pedacos) {
				const combinada = linha ? `${linha} ${pedaco}` : pedaco;
				if (linha && fonte.widthOfTextAtSize(combinada, tamanho) > larguraMaxima) {
					linhas.push(linha);
					linha = pedaco;
				} else {
					linha = combinada;
				}
			}
		}
		if (linha) linhas.push(linha);
	}
	return linhas.length ? linhas : ["-"];
}

function dividirPalavra(palavra, larguraMaxima, fonte, tamanho) {
	if (fonte.widthOfTextAtSize(palavra, tamanho) <= larguraMaxima) return [palavra];
	const resultado = [];
	let parte = "";
	for (const caractere of Array.from(palavra)) {
		if (parte && fonte.widthOfTextAtSize(parte + caractere, tamanho) > larguraMaxima) {
			resultado.push(parte);
			parte = caractere;
		} else {
			parte += caractere;
		}
	}
	if (parte) resultado.push(parte);
	return resultado;
}
