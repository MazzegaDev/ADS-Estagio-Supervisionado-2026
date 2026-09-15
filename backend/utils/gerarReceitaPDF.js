import { StandardFonts, PDFDocument } from "pdf-lib";
import fs from "fs";
import path from "path";

export async function gerarReceitaPDF(receita) {
	// Caminho do modelo PDF
	const caminhoModeloPDF = path.join(process.cwd(), "templates", "ModeloReceita.pdf");

	// Lê o PDF
	const modeloPDF = fs.readFileSync(caminhoModeloPDF);

	// Carrega o PDF
	const pdfDoc = await PDFDocument.load(modeloPDF);

	// Primeira página
	const pagina = pdfDoc.getPages()[0];

	// Fonte
	const fonte = await pdfDoc.embedFont(StandardFonts.Helvetica);

	const tamanhoFonte = 10;

	// POSIÇÕES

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

	// DATA

	pagina.drawText(formatarData(receita.data), {
		x: posicoes.data.x,
		y: posicoes.data.y,
		size: tamanhoFonte,
		font: fonte,
	});

	// PACIENTE

	pagina.drawText(`Paciente: ${receita.paciente}`, {
		x: posicoes.paciente.x,
		y: posicoes.paciente.y,
		size: tamanhoFonte,
		font: fonte,
	});

	// USO EXTERNO

	let yExterno = posicoes.usoExterno.y;

	receita.usoExterno.forEach((item, index) => {
		pagina.drawText(`${index + 1}. ${item.med_id.med_nome} - ${item.itreme_dosagem}`, {
			x: posicoes.usoExterno.x,
			y: yExterno,
			size: tamanhoFonte,
			font: fonte,
		});

		yExterno -= 18;

		pagina.drawText(`Modo de usar: ${item.med_id.med_modoDeUso}`, {
			x: posicoes.usoExterno.x,
			y: yExterno,
			size: 9,
			font: fonte,
		});

		yExterno -= 35;
	});

	// USO INTERNO

	let yInterno = posicoes.usoInterno.y;

	receita.usoInterno.forEach((item, index) => {
		pagina.drawText(`${index + 1}. ${item.med_id.med_nome} - ${item.itreme_dosagem}`, {
			x: posicoes.usoInterno.x,
			y: yInterno,
			size: tamanhoFonte,
			font: fonte,
		});

		yInterno -= 18;

		pagina.drawText(`Modo de usar: ${item.med_id.med_modoDeUso}`, {
			x: posicoes.usoInterno.x,
			y: yInterno,
			size: 9,
			font: fonte,
		});

		yInterno -= 35;
	});

	// GERA PDF

	const pdf = await pdfDoc.save();

	return pdf;
}

// FORMATA DATA

function formatarData(data) {
	const dataObj = new Date(data);

	const dia = String(dataObj.getDate()).padStart(2, "0");

	const mes = String(dataObj.getMonth() + 1).padStart(2, "0");

	const ano = dataObj.getFullYear();

	return `${dia}/${mes}/${ano}`;
}
