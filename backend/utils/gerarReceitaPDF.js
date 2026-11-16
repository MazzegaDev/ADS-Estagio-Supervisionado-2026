import { StandardFonts, PDFDocument } from "pdf-lib";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { sanitizarTextoPDF } from "./pdfRelatorioBase.helper.js";

export async function gerarReceitaPDF(receita) {
	let caminhoModeloPDF = fileURLToPath(new URL("../templates/ModeloReceita.pdf", import.meta.url));
	if (!fs.existsSync(caminhoModeloPDF)) {
		caminhoModeloPDF = path.join(process.cwd(), "templates", "ModeloReceita.pdf");
	}
	if (!fs.existsSync(caminhoModeloPDF)) {
		caminhoModeloPDF = path.join(process.cwd(), "backend", "templates", "ModeloReceita.pdf");
	}

	const modeloPDF = fs.readFileSync(caminhoModeloPDF);

	const pdfDoc = await PDFDocument.load(modeloPDF);

	const pagina = pdfDoc.getPages()[0];

	const fonte = await pdfDoc.embedFont(StandardFonts.Helvetica);

	const tamanhoFonte = 10;
	const tamanhoFonteModoUso = 9;

	const posicoes = {
		paciente: {
			x: 110,
			y: 680,
		},

		data: {
			x: 450,
			y: 800,
		},

		inicio: {
			x: 60,
			y: 560,
		},
	};

	// =========================
	// DATA
	// =========================

	pagina.drawText(sanitizarTextoPDF(formatarData(receita.data)), {
		x: posicoes.data.x,
		y: posicoes.data.y,
		size: tamanhoFonte,
		font: fonte,
	});

	// =========================
	// PACIENTE
	// =========================

	pagina.drawText(sanitizarTextoPDF(`Paciente: ${receita.paciente}`), {
		x: posicoes.paciente.x,
		y: posicoes.paciente.y,
		size: tamanhoFonte,
		font: fonte,
	});

	// =========================
	// USO INTERNO
	// =========================

	let y = posicoes.inicio.y;

	if (receita.usoInterno.length > 0) {
		pagina.drawText("interno", {
			x: 60,
			y,
			size: tamanhoFonte,
			font: fonte,
		});

		y -= 25;

		receita.usoInterno.forEach((item, index) => {
			y = desenharMedicamento(pagina, fonte, item, index, y, tamanhoFonte, tamanhoFonteModoUso);
		});

		y -= 15;
	}

	// =========================
	// USO EXTERNO
	// =========================

	if (receita.usoExterno.length > 0) {
		pagina.drawText("externo", {
			x: 60,
			y,
			size: tamanhoFonte,
			font: fonte,
		});

		y -= 25;

		receita.usoExterno.forEach((item, index) => {
			y = desenharMedicamento(pagina, fonte, item, index, y, tamanhoFonte, tamanhoFonteModoUso);
		});
	}

	const pdf = await pdfDoc.save();

	return pdf;
}
// ======================================================
// DESENHA UM MEDICAMENTO
// ======================================================

function desenharMedicamento(pagina, fonte, item, index, y, tamanhoFonte, tamanhoFonteModoUso) {
	const nomeMedicamento = item.med_id.med_principioAtivo;

	// Valor + unidade
	const quantidadePorUso = formatarQuantidadePorUso(item);

	// Texto do medicamento
	const textoMedicamento = `${index + 1}. ${nomeMedicamento}`;

	// =========================
	// MEDICAMENTO
	// =========================

	pagina.drawText(sanitizarTextoPDF(textoMedicamento), {
		x: 60,
		y,
		size: tamanhoFonte,
		font: fonte,
	});

	// =========================
	// QUANTIDADE POR USO
	// =========================

	const larguraMedicamento = fonte.widthOfTextAtSize(sanitizarTextoPDF(textoMedicamento), tamanhoFonte);

	const larguraQuantidade = fonte.widthOfTextAtSize(sanitizarTextoPDF(quantidadePorUso), tamanhoFonte);

	const xQuantidade = 520 - larguraQuantidade;

	// =========================
	// PONTILHADO
	// =========================

	const xInicioPontilhado = 60 + larguraMedicamento + 8;

	const espacoDisponivel = xQuantidade - xInicioPontilhado - 8;

	const quantidadePontos = Math.floor(espacoDisponivel / 3);

	if (quantidadePontos > 0) {
		pagina.drawText(".".repeat(quantidadePontos), {
			x: xInicioPontilhado,
			y,
			size: tamanhoFonte,
			font: fonte,
		});
	}

	// Quantidade
	pagina.drawText(sanitizarTextoPDF(quantidadePorUso), {
		x: xQuantidade,
		y,
		size: tamanhoFonte,
		font: fonte,
	});

	// =========================
	// MODO DE USAR
	// =========================

	y -= 18;

	if (item.itreme_observacao) {
		const linhas = quebrarTexto(`Modo de usar: ${item.itreme_observacao}`, 95);

		linhas.forEach((linha) => {
			pagina.drawText(sanitizarTextoPDF(linha), {
				x: 60,
				y,
				size: tamanhoFonteModoUso,
				font: fonte,
			});

			y -= 13;
		});
	}

	// =========================
	// PERÍODO DE USO
	// =========================

	if (item.itreme_tempoConsumo) {
		const linhas = quebrarTexto(`Período de uso: ${item.itreme_tempoConsumo}`, 95);

		linhas.forEach((linha) => {
			pagina.drawText(sanitizarTextoPDF(linha), {
				x: 60,
				y,
				size: tamanhoFonteModoUso,
				font: fonte,
			});

			y -= 13;
		});
	}

	// Espaçamento entre medicamentos
	y -= 18;

	return y;
}
// ======================================================
// QUANTIDADE POR USO
// ======================================================

function formatarQuantidadePorUso(item) {
	const quantidade = Number(item.itreme_dosagem);

	const unidade = item.med_id.med_unidadeDeMedida?.trim();

	if (!unidade) {
		return quantidade.toString();
	}

	return `${quantidade} ${unidade}`;
}
// ======================================================
// QUEBRA TEXTO
// ======================================================

function quebrarTexto(texto, quantidadeCaracteres) {
	const palavras = texto.split(" ");
	const linhas = [];

	let linhaAtual = "";

	palavras.forEach((palavra) => {
		const teste = linhaAtual ? `${linhaAtual} ${palavra}` : palavra;

		if (teste.length > quantidadeCaracteres) {
			if (linhaAtual) {
				linhas.push(linhaAtual);
			}

			linhaAtual = palavra;
		} else {
			linhaAtual = teste;
		}
	});

	if (linhaAtual) {
		linhas.push(linhaAtual);
	}

	return linhas;
}

function formatarData(data) {
	if (!data) return "—";
	if (data instanceof Date && !Number.isNaN(data.getTime())) {
		const dia = String(data.getDate()).padStart(2, "0");
		const mes = String(data.getMonth() + 1).padStart(2, "0");
		const ano = data.getFullYear();
		return `${dia}/${mes}/${ano}`;
	}
	const partes = String(data).slice(0, 10).split("-");
	if (partes.length === 3 && partes.every(Boolean)) {
		return `${partes[2]}/${partes[1]}/${partes[0]}`;
	}
	return String(data);
}
