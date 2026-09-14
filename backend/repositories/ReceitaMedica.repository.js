import ReceitaMedicaEntity from "../entities/receitaMedica.entity.js";
import ItensReceitaMedicaEntity from "../entities/itensReceitaMedica.entity.js";
import MedicamentoEntity from "../entities/medicamento.entity.js";

import DataBase from "../database/db.js";

export default class ReceitaMedicaRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor() {
		this.#db = new DataBase();
	}

	async consultar() {
		const sql =
			"select * from Receita_Medica inner join ItensReceita on Receita_Medica.id = ItensReceita.id_receita_medica inner join Medicamentos on ItensReceita.id_medicamento = Medicamentos.id";

		let receitaMedica = [];

		const rows = await this.#db.ExecutaComando(sql);

		for (const row of rows) {
			receitaMedica.push(this.toMap(row));
		}

		return receitaMedica;
	}

	async listarReceitaPorId(id) {
		const sql =
			"select * from Receita_Medica inner join ItensReceita on Receita_Medica.id = ItensReceita.id_receita_medica inner join Medicamentos on ItensReceita.id_medicamento = Medicamentos.id where id = ?";
		const value = [id];
		const rows = await this.#db.ExecutaComando(sql, value);

		if (rows.length > 0) {
			const row = rows[0];
			let receitaMedica = this.toMap(row);

			return receitaMedica;
		}

		return null;
	}

	//Deve ser invocado primeiro
	async criarReceitaMedica(data) {
		const sql = "insert into Receita_Medica (observacoes, id_atendimento) values (?, ?)";
		const values = [data.reme_observacoes, data.ate_id];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async criarItensDaReceita(data) {
		const sql =
			"insert into ItensReceita(quantidade, dosagem, id_receita_medica, id_medicamento ) values (?, ?, ?, ?)";

		const values = [data.itreme_quantidade, data.itreme_dosagem, data.reme_id, data.med_id];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	toMap(row) {
		let itensReceita = new ItensReceitaMedicaEntity();
		itensReceita.itreme_id = row["id"];
		itensReceita.itreme_quantidade = row["quantidade"];

		itensReceita.reme_id = new ReceitaMedicaEntity();
		itensReceita.reme_id.reme_id = row["id"];
		itensReceita.reme_id.reme_observacoes = row["observacoes"];
		itensReceita.reme_id.ate_id = row["id_atendimento"];

		itensReceita.med_id = new MedicamentoEntity();
		itensReceita.med_id.med_id = row["id"];
		itensReceita.med_id.med_nome = row["nome"];
		itensReceita.med_id.med_principioAtivo = row["principioAtivo"];
		itensReceita.med_id.med_modoDeUso = row["modoDeUso"];
		itensReceita.med_id.med_tipo = row["tipo"];

		return itensReceita;
	}
}
