import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import ReceitaFinanceiraRepository from "../../repositories/receitaFinanceira.repository.js";
import ReceitaFinanceira from "../../entities/receitaFinanceira.entity.js";

after(async () => {
	await Database.fecharPool();
});

test("ReceitaFinanceiraRepository.listar executa consulta com joins de paciente e tratamento", async () => {
	let sqlExecutado = "";
	const mockDb = {
		async ExecutaComando(sql) {
			sqlExecutado = sql;
			return [
				{
					id: 1,
					data: "2026-10-28",
					valor: 200,
					pagamento: "PIX",
					id_atendimento: 5,
					paciente_nome: "Maria",
					procedimento_nome: "Facial",
				},
			];
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const lista = await repo.listar();

	assert.equal(lista.length, 1);
	assert.equal(lista[0].paciente_nome, "Maria");
	assert.match(sqlExecutado, /FROM Receita_financeira rf/i);
	assert.match(sqlExecutado, /LEFT JOIN atendimento a ON rf\.id_atendimento = a\.id/i);
	assert.match(sqlExecutado, /LEFT JOIN paciente p ON ag\.id_paciente = p\.id/i);
	assert.match(sqlExecutado, /ORDER BY rf\.data DESC/i);
});

test("ReceitaFinanceiraRepository.consultarAtendimentosRealizados recupera atendimentos concluídos e exclui cancelados e futuros", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];
	const atendimentosRetorno = [
		{
			ate_id: 10,
			ate_data: "2026-10-20",
			ate_horarioInicio: "10:00:00",
			ate_horarioFim: "11:00:00",
			ate_tipo: "Consulta",
			ate_status: "Concluido",
			pac_id: 2,
			pac_nome: "Patrícia",
			pac_cpf: "123.456.789-01",
			tra_id: 1,
			tra_nome: "Limpeza de Pele",
			tra_valorTotal: 300,
			pro_id: 1,
			pro_nome: "Mariana",
			total_recebido: 150,
		},
	];

	const mockDb = {
		async ExecutaComando(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return atendimentosRetorno;
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const resultado = await repo.consultarAtendimentosRealizados();

	assert.equal(resultado.length, 1);
	assert.equal(resultado[0].ate_id, 10);
	assert.equal(resultado[0].ate_status, "Concluido");

	// Garante que a query filtra status Concluido
	assert.match(sqlExecutado, /a\.status = 'Concluido'/i);

	// Garante que agendamentos cancelados são excluídos
	assert.match(sqlExecutado, /ag\.status != 'Cancelado'/i);

	// Garante que agendamentos futuros não são tratados como atendimentos realizados
	assert.match(sqlExecutado, /a\.data <= CURRENT_DATE\(\)/i);

	// Garante que utiliza GROUP BY para evitar duplicidade caso haja mais de uma receita vinculada
	assert.match(sqlExecutado, /GROUP BY a\.id/i);
	assert.match(sqlExecutado, /COALESCE\(SUM\(rf\.valor\), 0\) AS total_recebido/i);
});

test("ReceitaFinanceiraRepository.consultarAtendimentosRealizados aplica filtros de paciente e período", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];

	const mockDb = {
		async ExecutaComando(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return [];
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	await repo.consultarAtendimentosRealizados({
		pacienteId: 4,
		dataInicio: "2026-10-01",
		dataFim: "2026-10-25",
	});

	assert.match(sqlExecutado, /p\.id = \?/i);
	assert.match(sqlExecutado, /a\.data >= \?/i);
	assert.match(sqlExecutado, /a\.data <= \?/i);
	assert.deepEqual(paramsExecutados, [4, 4, 4, "2026-10-01", "2026-10-25"]);
});

test("ReceitaFinanceiraRepository.listarPorAtendimento filtra pelo id_atendimento", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];

	const mockDb = {
		async ExecutaComando(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return [{ id: 3, data: "2026-10-25", valor: 100, pagamento: "PIX", id_atendimento: 8 }];
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const lista = await repo.listarPorAtendimento(8);

	assert.equal(lista.length, 1);
	assert.equal(lista[0].ate_id, 8);
	assert.match(sqlExecutado, /WHERE id_atendimento = \?/i);
	assert.deepEqual(paramsExecutados, [8]);
});

test("ReceitaFinanceiraRepository.gravar insere registro e define rece_id", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];

	const mockDb = {
		async ExecutaComandoLastInserted(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return 25;
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const entidade = new ReceitaFinanceira(0, "2026-10-29", 199.9, "Cartão de Crédito", 6);
	const sucesso = await repo.gravar(entidade);

	assert.equal(sucesso, true);
	assert.equal(entidade.rece_id, 25);
	assert.match(sqlExecutado, /INSERT INTO Receita_financeira/i);
	assert.deepEqual(paramsExecutados, ["2026-10-29", 199.9, "Cartão de Crédito", 6]);
});

test("ReceitaFinanceiraRepository.obter retorna entidade quando encontra e null quando não", async () => {
	const mockDb = {
		async ExecutaComando(sql, params) {
			if (params[0] === 25) {
				return [{ id: 25, data: "2026-10-29", valor: 199.9, pagamento: "PIX", id_atendimento: 6 }];
			}
			return [];
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const encontrado = await repo.obter(25);
	assert.ok(encontrado);
	assert.equal(encontrado.rece_id, 25);

	const naoEncontrado = await repo.obter(999);
	assert.equal(naoEncontrado, null);
});

test("ReceitaFinanceiraRepository.atualizar executa UPDATE com valores corretos", async () => {
	let sqlExecutado = "";
	let paramsExecutados = [];

	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			sqlExecutado = sql;
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const entidade = new ReceitaFinanceira(25, "2026-10-30", 250, "PIX", 6);
	const sucesso = await repo.atualizar(entidade);

	assert.equal(sucesso, true);
	assert.match(sqlExecutado, /UPDATE Receita_financeira SET/i);
	assert.deepEqual(paramsExecutados, ["2026-10-30", 250, "PIX", 6, 25]);
});

test("ReceitaFinanceiraRepository.excluir executa comando de exclusão", async () => {
	let paramsExecutados = [];

	const mockDb = {
		async ExecutaComandoNonQuery(sql, params) {
			paramsExecutados = params;
			return true;
		},
	};

	const repo = new ReceitaFinanceiraRepository(mockDb);
	const resultado = await repo.excluir(25);

	assert.equal(resultado, true);
	assert.deepEqual(paramsExecutados, [25]);
});

