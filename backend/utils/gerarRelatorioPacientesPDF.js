import {
	formatarDataPDF,
	formatarPeriodoPDF,
	gerarPDFRelatorioBase,
} from "./pdfRelatorioBase.helper.js";

export async function gerarRelatorioPacientesPDF({ filtros = {}, estatisticas = {}, listaDetalhada = [] }) {
	return await gerarPDFRelatorioBase({
		titulo: "Relatório de Pacientes",
		filtros: [
			{ rotulo: "Período", valor: formatarPeriodoPDF(filtros.dataCadastroInicio, filtros.dataCadastroFim) },
			{ rotulo: "Status", valor: filtros.status || "Todos" },
			{ rotulo: "Busca por nome ou CPF", valor: filtros.buscaTextual || "Todos" },
		],
		indicadores: [
			{ rotulo: "Total de pacientes", valor: estatisticas.totalPacientes ?? 0 },
			{ rotulo: "Novos pacientes", valor: estatisticas.novosPacientes ?? 0 },
			{ rotulo: "Ativos", valor: estatisticas.ativos ?? 0 },
			{ rotulo: "Inativos", valor: estatisticas.inativos ?? 0 },
		],
		colunas: [
			{ chave: "paciente_id", rotulo: "ID", largura: 0.06 },
			{ chave: "nome", rotulo: "Paciente", largura: 0.23 },
			{ chave: "cpf", rotulo: "CPF", largura: 0.17 },
			{ chave: "telefone", rotulo: "Telefone", largura: 0.16 },
			{ chave: "dataCadastro", rotulo: "Data de cadastro", largura: 0.19 },
			{ chave: "status", rotulo: "Status", largura: 0.19 },
		],
		registros: listaDetalhada.map((paciente) => ({
			paciente_id: paciente.paciente_id ?? "—",
			nome: paciente.nome || "—",
			cpf: paciente.cpf || "—",
			telefone: paciente.telefone || "—",
			dataCadastro: formatarDataPDF(paciente.dataCadastro),
			status: paciente.status || "—",
		})),
	});
}
