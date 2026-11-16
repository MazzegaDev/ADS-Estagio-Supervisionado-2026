import assert from "node:assert/strict";
import test, { after } from "node:test";
import Database from "../../database/db.js";
import RelatorioServicoRepository from "../../repositories/relatorioServico.repository.js";

after(async () => {
	await Database.fecharPool();
});

test("agrega serviço por demanda com valores parametrizados e campos reais", async () => {
	const chamadas = [];
	const banco = {
		async ExecutaComando(sql, valores = []) {
			chamadas.push({ sql, valores });
			if (sql.includes("COUNT(*) AS totalServicos")) {
				return [{ totalServicos: 2, valorMedio: 125 }];
			}
			if (sql.includes("LIMIT 1")) {
				return [{ servicoId: 7, nome: "Hidratação facial", totalAgendamentos: 4 }];
			}
			if (sql.includes("s.duracao AS duracao")) {
				return [{
					servicoId: 7,
					nome: "Hidratação facial",
					duracao: "00:45:00",
					valor: 110,
					totalAgendamentos: 4,
				}];
			}
			return [{ servicoId: 7, nome: "Hidratação facial", totalAgendamentos: 4 }];
		},
	};
	const repo = new RelatorioServicoRepository(banco);
	const filtros = {
		dataInicio: "2026-11-01",
		dataFim: "2026-11-30",
		busca: "facial",
	};

	const estatisticas = await repo.gerarEstatisticas(filtros);
	const graficos = await repo.gerarGraficos(filtros);
	const lista = await repo.gerarListaDetalhada(filtros);

	assert.equal(estatisticas.totalServicos, 2);
	assert.equal(estatisticas.valorMedio, 125);
	assert.deepEqual(estatisticas.servicoMaisDemandado, {
		id: 7,
		nome: "Hidratação facial",
		totalAgendamentos: 4,
	});
	assert.deepEqual(graficos, [{ id: 7, nome: "Hidratação facial", totalAgendamentos: 4 }]);
	assert.deepEqual(lista, [{
		id: 7,
		nome: "Hidratação facial",
		duracao: "00:45",
		valor: 110,
		totalAgendamentos: 4,
	}]);
	assert.ok(chamadas.every(({ sql }) => sql.includes("?")));
	assert.ok(chamadas.some(({ sql }) => sql.includes("UNION")));
	assert.ok(chamadas.some(({ sql }) => sql.includes("GROUP BY vinculos.id_servico")));
	assert.deepEqual(chamadas[0].valores, ["%facial%"]);
});
