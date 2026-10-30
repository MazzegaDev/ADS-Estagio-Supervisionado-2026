import ServicoEntity from "../entities/servico.entity.js";
import Database from "../database/db.js";

export default class ServicoRepository {
	#db;

	constructor() {
		this.#db = new Database();
	}

	async cadastrar(servicoData) {
		const sql = "insert into servico (nome, duracao, valor) values (?, ?, ?)";

		const values = [servicoData.serv_nome, servicoData.serv_duracao, servicoData.serv_valor];

		const servico = await this.#db.ExecutaComandoNonQuery(sql, values);

		return servico;
	}

	async consultar() {
		const sql = "select * from servico";

		let servicos = [];

		// Recupera todos os registros do banco, isso vem como um Array
		const rows = await this.#db.ExecutaComando(sql);

		//Iteramos sobre esse Array
		for (const row of rows) {
			//Colocamos no array cada objeto que foi estruturado em uma iteração
			servicos.push(this.toMap(row));
		}

		//Retorna pra quem chamou o metodo (Service)
		return servicos;
	}

	async consultarRelatorio() {
		const sql = `
			SELECT s.id AS serv_id, s.nome AS serv_nome, s.valor AS serv_valor,
				   COALESCE(selecoes.total_selecoes, 0) AS total_selecoes
			FROM servico s
			LEFT JOIN (
				SELECT vinculos.id_servico, COUNT(*) AS total_selecoes
				FROM (
					SELECT id_servico FROM agendamento_servico
					UNION ALL
					SELECT id_servico FROM tratamento_servico
				) vinculos
				GROUP BY vinculos.id_servico
			) selecoes ON selecoes.id_servico = s.id
			ORDER BY total_selecoes DESC, s.nome ASC
		`;

		return await this.#db.ExecutaComando(sql);
	}

	async consultarPorId(id) {
		const sql = "select * from servico where id = ?";
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		//Verifica se o sql retornou algo
		if (rows.length > 0) {
			//Retorna um array apenas com uma posição [0]
			const row = rows[0];

			//Se sim estrutura o dado
			let servico = this.toMap(row);

			return servico;
		}

		//Se não retorna null
		return null;
	}

	async atualizar(servicoData) {
		const sql = "update servico set nome = ?, duracao = ?, valor = ? where id = ?";

		const values = [
			servicoData.serv_nome,
			servicoData.serv_duracao,
			servicoData.serv_valor,
			servicoData.serv_id,
		];

		const servico = await this.#db.ExecutaComandoNonQuery(sql, values);
		if (servico) return true;
		return Boolean(await this.consultarPorId(servicoData.serv_id));
	}

	async deletar(id) {
		const sql = "delete from servico where id = ?";

		const values = [id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async consultarAgendamentos(idServico) {
		const sql = `
			SELECT a.id as age_id, a.data as age_data, a.age_hora as age_hora, a.status as age_status,
			       p.nome AS paciente_nome, prof.nome AS profissional_nome
			FROM agendamento_servico as_serv
			INNER JOIN agendamento a ON as_serv.id_agendamento = a.id
			INNER JOIN paciente p ON a.id_paciente = p.id
			INNER JOIN profissional prof ON a.id_profissional = prof.id
			WHERE as_serv.id_servico = ?
			ORDER BY a.data ASC, a.age_hora ASC, a.id ASC
		`;

		return await this.#db.ExecutaComando(sql, [idServico]);
	}

	toMap(row) {
		// Estrutura o dado que veio do banco em um objeto do tipo ServicoEntity
		let servico = new ServicoEntity();
		servico.serv_id = row["id"];
		servico.serv_nome = row["nome"];
		servico.serv_duracao = this.#formatarDuracao(row["duracao"]);
		servico.serv_valor = row["valor"];

		return servico;
	}

	#formatarDuracao(duracao) {
		if (!duracao) return "";
		const partes = String(duracao).split(":");
		if (partes.length >= 2) {
			return `${partes[0].padStart(2, "0")}:${partes[1].padStart(2, "0")}`;
		}
		return String(duracao);
	}
}
