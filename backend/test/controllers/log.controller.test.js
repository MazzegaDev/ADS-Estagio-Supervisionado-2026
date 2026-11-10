import assert from "node:assert/strict";
import test, { after } from "node:test";
import LogController from "../../controller/log.controller.js";
import Database from "../../database/db.js";

after(async () => {
	await Database.fecharPool();
});

function criarResposta() {
	return {
		statusCode: null,
		corpo: null,
		headers: {},
		chunks: [],
		status(code) {
			this.statusCode = code;
			return this;
		},
		json(corpo) {
			this.corpo = corpo;
			return this;
		},
		setHeader(chave, valor) {
			this.headers[chave] = valor;
			return this;
		},
		write(conteudo) {
			this.chunks.push(conteudo);
			return true;
		},
		end() {
			this.terminou = true;
			return this;
		},
	};
}

test("listagem aplica filtros, paginação e mascara CPF na descrição", async () => {
	let filtrosConsultados;
	const controller = new LogController({
		async consultarPaginado(filtros, opcoes) {
			filtrosConsultados = { filtros, opcoes };
			return [{
				id: 1,
				descricao: "Paciente com CPF 123.456.789-01",
				acao: "CRIAR",
			}];
		},
		async obterIndicadores() {
			return { total: 31, totalAcoes: 2, totalModulos: 3, totalUsuarios: 4 };
		},
	});
	const res = criarResposta();

	await controller.listar({
		query: { dataInicio: "2026-11-01", idUsuario: "2", pagina: "2", limite: "10", ordem: "asc" },
	}, res);

	assert.equal(res.statusCode, 200);
	assert.deepEqual(filtrosConsultados, {
		filtros: {
			dataInicio: "2026-11-01",
			dataFim: "",
			idUsuario: "2",
			acao: "",
			modulo: "",
			busca: "",
		},
		opcoes: { pagina: 2, limite: 10, ordem: "asc" },
	});
	assert.equal(res.corpo.registros[0].descricao, "Paciente com CPF [CPF ocultado]");
	assert.equal(res.corpo.paginacao.totalPaginas, 4);
});

test("listagem rejeita datas inválidas e parâmetros repetidos", async () => {
	const controller = new LogController({
		async consultarPaginado() {
			assert.fail("A consulta não deve ser executada com filtros inválidos.");
		},
	});
	const dataInvalida = criarResposta();
	await controller.listar({ query: { dataInicio: "2026-02-30" } }, dataInvalida);
	assert.equal(dataInvalida.statusCode, 400);

	const parametroRepetido = criarResposta();
	await controller.listar({ query: { idUsuario: ["1", "2"] } }, parametroRepetido);
	assert.equal(parametroRepetido.statusCode, 400);
});

test("detalhes retornam 404 quando o log não existe", async () => {
	const controller = new LogController({
		async obterPorId() {
			return null;
		},
	});
	const res = criarResposta();

	await controller.obterPorId({ params: { id: "99" } }, res);

	assert.equal(res.statusCode, 404);
	assert.equal(res.corpo.msg, "Log não encontrado.");
});

test("exportação CSV consulta todos os registros filtrados em lotes", async () => {
	const offsets = [];
	const controller = new LogController({
		async consultarParaExportacao(filtros, offset, limite) {
			offsets.push({ filtros, offset, limite });
			if (offset > 0) return [];
			return Array.from({ length: 500 }, (_, indice) => ({
				id: indice + 1,
				data: "2026-11-10 10:00:00",
				usuarioId: 2,
				usuarioEmail: "admin@example.com",
				usuarioPerfil: "ADM",
				acao: "CRIAR",
				modulo: "USUARIO",
				registroId: 3,
				descricao: 'Descrição; com "aspas" e CPF 123.456.789-01',
			}));
		},
	});
	const res = criarResposta();

	await controller.exportarCsv({ query: { modulo: "USUARIO" } }, res);

	assert.equal(res.statusCode, 200);
	assert.match(res.headers["Content-Type"], /text\/csv/);
	assert.deepEqual(offsets.map((lote) => lote.offset), [0, 500]);
	assert.equal(offsets[0].filtros.modulo, "USUARIO");
	assert.match(res.chunks.join(""), /"Descrição; com ""aspas"" e CPF/);
	assert.match(res.chunks.join(""), /\[CPF ocultado\]/);
	assert.doesNotMatch(res.chunks.join(""), /123\.456\.789-01/);
	assert.equal(res.terminou, true);
});

test("descrições ocultam credenciais e exportação neutraliza fórmulas CSV", async () => {
	const controller = new LogController({
		async consultarPaginado() {
			return [{ id: 1, descricao: "token: valor secreto restante" }];
		},
		async obterIndicadores() {
			return { total: 1 };
		},
		async consultarParaExportacao() {
			return [{
				id: 1,
				acao: "=1+1",
				descricao: "password: segredo",
			}];
		},
	});
	const listagem = criarResposta();
	await controller.listar({ query: {} }, listagem);
	assert.equal(listagem.corpo.registros[0].descricao, "token: [ocultado]");

	const csv = criarResposta();
	await controller.exportarCsv({ query: {} }, csv);
	assert.match(csv.chunks.join(""), /"'=1\+1"/);
	assert.match(csv.chunks.join(""), /password: \[ocultado\]/);
});
