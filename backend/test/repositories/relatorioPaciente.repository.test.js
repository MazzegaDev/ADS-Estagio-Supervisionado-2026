import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioPacienteRepository from "../../repositories/relatorioPaciente.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("gerarEstatisticas agrupa pacientes, aplica filtros calculados e normaliza os totais", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [{
				totalPacientes: "4",
				novosPacientes: "2",
				ativos: "3",
				inativos: "1",
			}];
		},
	};
	const repo = new RelatorioPacienteRepository(banco);

	const indicadores = await repo.gerarEstatisticas({
		dataCadastroInicio: "2026-01-01",
		dataCadastroFim: "2026-03-31",
		status: "Ativo",
	});

	assert.deepEqual(indicadores, {
		totalPacientes: 4,
		novosPacientes: 2,
		ativos: 3,
		inativos: 1,
	});
	assert.match(sqlExecutado, /LEFT JOIN agendamento a ON a\.id_paciente = p\.id/i);
	assert.match(sqlExecutado, /GROUP BY p\.id/i);
	assert.match(sqlExecutado, /HAVING MIN\(a\.data\) >= \?/i);
	assert.match(sqlExecutado, /MIN\(a\.data\) <= \?/i);
	assert.match(sqlExecutado, /MAX\(a\.data\) >= DATE_SUB\(CURDATE\(\), INTERVAL 12 MONTH\)/i);
	assert.deepEqual(valoresExecutados, ["2026-01-01", "2026-03-31", "Ativo"]);
});

test("filtra por nome ou CPF com LIKE parametrizado", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [{ totalPacientes: "1", novosPacientes: "1", ativos: "1", inativos: "0" }];
		},
	};
	const repo = new RelatorioPacienteRepository(banco);

	await repo.gerarEstatisticas({ buscaTextual: "Ana_%" });

	assert.match(sqlExecutado, /p\.nome LIKE \? OR p\.cpf LIKE \?/i);
	assert.deepEqual(valoresExecutados, ["%Ana\\_\\%%", "%Ana\\_\\%%"]);
});

test("gera dados mensais e diários do gráfico com os filtros parametrizados", async () => {
	const chamadas = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			chamadas.push({ sql, valores });
			return [{ periodo: "10/2026", quantidade: "15" }];
		},
	};
	const repo = new RelatorioPacienteRepository(banco);

	const mensal = await repo.gerarDadosGrafico({ status: "Ativo" });
	const diario = await repo.gerarDadosGrafico({
		dataCadastroInicio: "2026-10-01",
		dataCadastroFim: "2026-10-31",
	});

	assert.deepEqual(mensal, [{ periodo: "10/2026", quantidade: 15 }]);
	assert.match(chamadas[0].sql, /DATE_FORMAT\(MIN\(pacientes\.dataCadastro\), '%m\/%Y'\)/);
	assert.match(chamadas[0].sql, /GROUP BY DATE_FORMAT\(pacientes\.dataCadastro, '%Y-%m'\)/);
	assert.deepEqual(chamadas[0].valores, ["Ativo"]);
	assert.match(chamadas[1].sql, /DATE_FORMAT\(MIN\(pacientes\.dataCadastro\), '%d\/%m\/%Y'\)/);
	assert.match(chamadas[1].sql, /GROUP BY DATE_FORMAT\(pacientes\.dataCadastro, '%Y-%m-%d'\)/);
	assert.deepEqual(chamadas[1].valores, ["2026-10-01", "2026-10-31"]);
});

test("gerarListaDetalhada ordena pelo primeiro agendamento mais recente", async () => {
	let sqlExecutado = "";
	let valoresExecutados = [];
	const banco = {
		async ExecutaComando(sql, valores) {
			sqlExecutado = sql;
			valoresExecutados = valores;
			return [{
				paciente_id: 8,
				nome: "Maria",
				cpf: "123.456.789-00",
				telefone: null,
				dataCadastro: null,
				status: "Inativo",
			}];
		},
	};
	const repo = new RelatorioPacienteRepository(banco);

	const pacientes = await repo.gerarListaDetalhada({ status: "Inativo" });

	assert.equal(pacientes[0].dataCadastro, null);
	assert.match(sqlExecutado, /GROUP BY p\.id/i);
	assert.match(sqlExecutado, /ORDER BY dataCadastro DESC, paciente_id DESC/i);
	assert.deepEqual(valoresExecutados, ["Inativo"]);
});
