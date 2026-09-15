import { StandardFonts, PDFDocument } from "pdf-lib";
import fs from "fs";
import path from "path";

export async function gerarReceitaPDF(receita) {
	//Caminho do modelo PDF usado
	const caminhoModeloPDF = path.join(__dirname, "../templates/ModeloReceita.pdf");

	//Ler o PDF
	const modeloPDF = fs.read(caminhoModeloPDF);

	//Carregar o PDF
	const pdfDoc = await PDFDocument.load(modeloPDF);

	//Pegar a primeira pagina
	const pagina = pdfDoc.getPages()[0];

	const fonte = await pdfDoc.embedFont(StandardFonts.Helvetica);

	const tamanhoFonte = 10;

	const posicoes = {
		paciente: {
			x: 110,
			y: 680,
		},

		data: {
			x: 450,
			y: 800,
		},

		usoExterno: {
			x: 60,
			y: 560,
		},

		usoInterno: {
			x: 60,
			y: 350,
		},
	};

	//Informações

	//Data
	pagina.drawText(receita.data, {
		x: posicoes.data.x,
		y: posicoes.data.y,
		size: tamanhoFonte,
		font: fonte,
	});

	//Medicamentos externos
	let yExterno = posicoes.usoExterno.y;
	receita.usoExterno.forEach((item, index) => {
		pagina.drawText(`${index + 1}. ${item.medicamento} - ${item.quantidade}`, {
			x: posicoes.usoExterno.x,
			y: posicoes.usoExterno.y,
			size: tamanhoFonte,
			font: fonte,
		});

		yExterno -= 18;

		pagina.drawText(`Modo de usar: ${item.modoUso}`, {
			x: posicoes.usoExterno.x,
			y: posicoes.usoExterno.y,
			size: 9,
			font: fonte,
		});

		yExterno -= 35;
	});
	//Medicamentos internos
	let yInterno = posicoes.usoInterno.y;
	receita.usoExterno.forEach((item, index) => {
		pagina.drawText(`${index + 1}. ${item.medicamento} - ${item.quantidade}`, {
			x: posicoes.usoInterno.x,
			y: posicoes.usoInterno.y,
			size: tamanhoFonte,
			font: fonte,
		});

		yInterno -= 18;

		pagina.drawText(`Modo de usar: ${item.modoUso}`, {
			x: posicoes.usoInterno.x,
			y: posicoes.usoInterno.y,
			size: 9,
			font: fonte,
		});

		yInterno -= 35;
	});

	//salva o pdf
	const pdf = await pdfDoc.save();

	return pdf;
}
