import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import { gerarRelatorioAtendimentosPDF } from "../../utils/gerarRelatorioAtendimentosPDF.js";
import { gerarRelatorioFinanceiroPDF } from "../../utils/gerarRelatorioFinanceiroPDF.js";
import { gerarRelatorioInsumosPDF } from "../../utils/gerarRelatorioInsumosPDF.js";
import {
	gerarPDFRelatorioBase,
	sanitizarTextoPDF,
} from "../../utils/pdfRelatorioBase.helper.js";
import { gerarRelatorioAgendamentosPDF } from "../../utils/gerarRelatorioAgendamentosPDF.js";
import { gerarRelatorioAvaliacoesPDF } from "../../utils/gerarRelatorioAvaliacoesPDF.js";
import { gerarRelatorioEvolucoesPDF } from "../../utils/gerarRelatorioEvolucoesPDF.js";
import { gerarRelatorioPacientesPDF } from "../../utils/gerarRelatorioPacientesPDF.js";
import { gerarRelatorioServicosPDF } from "../../utils/gerarRelatorioServicosPDF.js";

async function validarPDF(bytes) {
	assert.ok(Buffer.isBuffer(bytes));
	assert.equal(bytes.toString("ascii", 0, 5), "%PDF-");
	const documento = await PDFDocument.load(bytes);
	assert.ok(documento.getPageCount() >= 1);
	return documento;
}

test("sanitizarTextoPDF preserva acentos latinos e troca caracteres incompatíveis", () => {
	assert.equal(
		sanitizarTextoPDF("Avaliação — atendimento 🩺"),
		"Avaliação - atendimento",
	);
	assert.equal(sanitizarTextoPDF("Ação: 50 € • ok"), "Ação: 50 € - ok");
});

test("o helper pagina sem truncar registros ou textos longos", async () => {
	const registros = Array.from({ length: 60 }, (_, indice) => ({
		id: indice + 1,
		descricao: indice === 0 ? "texto-longo-".repeat(1800) : `Evolução clínica ${indice + 1}`,
	}));
	const bytes = await gerarPDFRelatorioBase({
		titulo: "Relatório de teste",
		filtros: [{ rotulo: "Período", valor: "01/11/2026 a 16/11/2026" }],
		indicadores: [{ rotulo: "Total", valor: registros.length }],
		colunas: [
			{ chave: "id", rotulo: "ID", largura: 0.1 },
			{ chave: "descricao", rotulo: "Descrição", largura: 0.9 },
		],
		registros,
	});

	const documento = await validarPDF(bytes);
	assert.ok(documento.getPageCount() > 2);
});

test("os quatro geradores produzem documentos PDF válidos", async () => {
	const documentos = await Promise.all([
		gerarRelatorioPacientesPDF({
			filtros: { dataCadastroInicio: "2026-11-01", dataCadastroFim: "2026-11-16" },
			estatisticas: { totalPacientes: 1, novosPacientes: 1, ativos: 1, inativos: 0 },
			listaDetalhada: [{
				paciente_id: 1,
				nome: "João da Silva",
				cpf: "123.456.789-00",
				telefone: null,
				dataCadastro: "2026-11-03",
				status: "Ativo",
			}],
		}),
		gerarRelatorioAgendamentosPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-16" },
			indicadores: { total: 1, agendados: 1, concluidos: 0, pendentes: 0, cancelados: 0, faltas: 0 },
			agendamentos: [{
				age_data: "2026-11-16",
				age_hora: "09:30:00",
				paciente_nome: "João da Silva",
				profissional_nome: "Ana",
				servicos_nomes: "Consulta",
				age_status: "Agendado",
			}],
		}),
		gerarRelatorioAvaliacoesPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-16" },
			estatisticas: {
				totalAvaliacoes: 1,
				pacientesUnicos: 1,
				mediaDiaria: 1,
				profissionalDestaque: { nome: "Ana" },
			},
			listaDetalhada: [{
				dataAvaliacao: "2026-11-03",
				paciente_nome: "João da Silva",
				profissional_nome: "Ana",
				queixa: "Sensibilidade",
				resultado: "Pele sensível",
				status: "Concluído",
			}],
		}),
		gerarRelatorioEvolucoesPDF({
			filtros: {
				dataInicio: "2026-11-01",
				dataFim: "2026-11-16",
				comFotos: "com_fotos",
			},
			estatisticas: {
				totalEvolucoes: 1,
				pacientesUnicos: 1,
				mediaPorPaciente: 1,
				taxaDocumentacaoFotografica: 100,
				totalFotosAntes: 1,
				totalFotosDepois: 1,
			},
			listaDetalhada: [{
				data: "2026-11-03",
				paciente_nome: "João da Silva",
				profissional_nome: "Ana",
				descricao: "Evolução clínica",
				fotos_antes: 1,
				fotos_depois: 1,
				total_fotos: 2,
			}],
		}),
	]);

	for (const documento of documentos) await validarPDF(documento);
});

test("os outros quatro geradores usam o helper comum e produzem PDFs válidos", async () => {
	const documentos = await Promise.all([
		gerarRelatorioAtendimentosPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-30" },
			indicadores: { total: 1, concluidos: 1, emAndamento: 0, naoIniciados: 0, cancelados: 0 },
			grafico: [{ periodo: "2026-11-03", rotuloCompleto: "03/11/2026", total: 1 }],
			atendimentos: [{
				ate_id: 1,
				ate_data: "2026-11-03",
				ate_horarioInicio: "10:00",
				ate_tipo: "Consulta",
				status_apresentado: "Concluído",
				paciente: { nome: "João da Silva" },
				tratamento: { nome: "Hidratação" },
				profissional: { nome: "Ana" },
				ate_observacoes: "Retorno agendado",
			}],
		}),
		gerarRelatorioInsumosPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-30" },
			indicadores: {
				totalInsumos: 1,
				totalUnidadesUtilizadas: 2,
				atendimentosComInsumos: 1,
				insumoMaisUtilizado: "Máscara hidratante",
			},
			grafico: [{ periodo: "2026-11-03", rotulo: "03/11", total: 2 }],
			insumos: [{
				insumo: { id: 1, nome: "Máscara hidratante" },
				quantidadeUtilizada: 2,
				paciente: { nome: "João da Silva" },
				tratamento: { nome: "Hidratação" },
				atendimento: { id: 1 },
				dataUtilizacao: "2026-11-03",
			}],
		}),
		gerarRelatorioFinanceiroPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-30", formaPagamento: "PIX" },
			indicadores: {
				total: 1,
				totalReceitas: 150,
				totalAtendimentos: 1,
				totalPacientes: 1,
				ticketMedioAtendimento: 150,
				ticketMedioPaciente: 150,
			},
			grafico: [{ periodo: "2026-11-01", rotulo: "11/2026", receitas: 150 }],
			porTratamento: [{ nome: "Hidratação", totalReceitas: 150, totalAtendimentos: 1, totalPacientes: 1 }],
			porFormaPagamento: [{ formaPagamento: "PIX", totalReceitas: 150, totalMovimentacoes: 1, participacao: 100 }],
			porPaciente: [{ nome: "João da Silva", totalReceitas: 150, totalAtendimentos: 1 }],
			movimentacoes: [{
				mov_id: 1,
				data: "2026-11-03",
				valor: 150,
				formaPagamento: "PIX",
				paciente: { nome: "João da Silva" },
				tratamento: { nome: "Hidratação" },
				atendimento: { id: 1 },
			}],
		}),
		gerarRelatorioServicosPDF({
			filtros: { dataInicio: "2026-11-01", dataFim: "2026-11-30", busca: "facial" },
			estatisticas: {
				totalServicos: 1,
				valorMedio: 110,
				servicoMaisDemandado: { nome: "Hidratação facial", totalAgendamentos: 2 },
			},
			graficos: [{ nome: "Hidratação facial", totalAgendamentos: 2 }],
			listaDetalhada: [{
				id: 1,
				nome: "Hidratação facial",
				duracao: "00:45",
				valor: 110,
				totalAgendamentos: 2,
			}],
		}),
	]);

	for (const documento of documentos) await validarPDF(documento);
});

test("insumos, atendimentos e financeiro mantêm todos os registros em relatórios paginados", async () => {
	const insumos = Array.from({ length: 45 }, (_, indice) => ({
		insumo: { id: indice + 1, nome: `Insumo ${indice + 1}` },
		quantidadeUtilizada: 1,
		paciente: { nome: `Paciente ${indice + 1}` },
		dataUtilizacao: "2026-11-03",
	}));
	const atendimentos = Array.from({ length: 45 }, (_, indice) => ({
		ate_id: indice + 1,
		ate_data: "2026-11-03",
		paciente: { nome: `Paciente ${indice + 1}` },
		tratamento: { nome: "Tratamento" },
		profissional: { nome: "Ana" },
		status_apresentado: "Concluído",
	}));
	const movimentacoes = Array.from({ length: 45 }, (_, indice) => ({
		mov_id: indice + 1,
		data: "2026-11-03",
		valor: 50,
		formaPagamento: "PIX",
		paciente: { nome: `Paciente ${indice + 1}` },
		tratamento: { nome: "Tratamento" },
	}));
	const [pdfInsumos, pdfAtendimentos, pdfFinanceiro] = await Promise.all([
		gerarRelatorioInsumosPDF({ insumos }),
		gerarRelatorioAtendimentosPDF({ atendimentos }),
		gerarRelatorioFinanceiroPDF({ movimentacoes }),
	]);

	for (const documento of [pdfInsumos, pdfAtendimentos, pdfFinanceiro]) {
		const carregado = await validarPDF(documento);
		assert.ok(carregado.getPageCount() > 1);
	}
});
