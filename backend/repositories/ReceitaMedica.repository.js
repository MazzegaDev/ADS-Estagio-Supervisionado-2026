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
		const sql = `SELECT
							Receita_Medica.id AS reme_id,
							Receita_Medica.data AS reme_data,
							Receita_Medica.id_paciente,
							Receita_Medica.id_atendimento,

							ItensReceita.id AS itreme_id,
							ItensReceita.dosagem,
							ItensReceita.observacao,
							ItensReceita.tempoConsumo,

							Medicamentos.id AS med_id,
							Medicamentos.nome,
							Medicamentos.principioAtivo,
							Medicamentos.modoDeConsumo,
							Medicamentos.unidadeDeMedida,
							Medicamentos.tipo

						FROM Receita_Medica

						INNER JOIN ItensReceita
							ON Receita_Medica.id = ItensReceita.id_receita_medica

						INNER JOIN Medicamentos
							ON ItensReceita.id_medicamento = Medicamentos.id;`;

		let receitaMedica = [];

		const rows = await this.#db.ExecutaComando(sql);

		for (const row of rows) {
			receitaMedica.push(this.toMap(row));
		}

		return receitaMedica;
	}

	async listarReceitaPorId(id) {
		const sql = ` SELECT
							Receita_Medica.id AS reme_id,
							Receita_Medica.data AS reme_data,
							Receita_Medica.id_paciente,
							Receita_Medica.id_atendimento,

							ItensReceita.id AS itreme_id,
							ItensReceita.dosagem,
							ItensReceita.observacao,
							ItensReceita.tempoConsumo,



							Medicamentos.id AS med_id,
							Medicamentos.nome,
							Medicamentos.principioAtivo,
							Medicamentos.modoDeConsumo,
							Medicamentos.unidadeDeMedida,
							Medicamentos.tipo

						FROM Receita_Medica

						INNER JOIN ItensReceita
							ON Receita_Medica.id = ItensReceita.id_receita_medica

						INNER JOIN Medicamentos
							ON ItensReceita.id_medicamento = Medicamentos.id

						WHERE Receita_Medica.id = ?`;
		const value = [id];

		let receitas = [];

		const rows = await this.#db.ExecutaComando(sql, value);

		for (const row of rows) {
			receitas.push(this.toMap(row));
		}

		return receitas;
	}

	//Deve ser invocado primeiro
	async criarReceitaMedica(data) {
		const sql = "insert into Receita_Medica (data, id_atendimento, id_paciente) values (?, ?, ?)";
		const values = [data.reme_data, data.ate_id, data.pac_id];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async criarItensDaReceita(data) {
		const sql =
			"insert into ItensReceita(dosagem, observacao, tempoConsumo, id_receita_medica, id_medicamento ) values (?, ?, ?, ?, ?)";

		const values = [
			data.itreme_dosagem,
			data.itreme_observacao,
			data.itreme_tempoConsumo,
			data.reme_id,
			data.med_id,
		];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async deletar(id) {
		const sql = "delete from Receita_Medica where id = ?";
		const values = [id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	toMap(row) {
		let itensReceita = new ItensReceitaMedicaEntity();

		itensReceita.itreme_id = row["itreme_id"];
		itensReceita.itreme_dosagem = row["dosagem"];
		itensReceita.itreme_observacao = row["observacao"];
		itensReceita.itreme_tempoConsumo = row["tempoConsumo"];

		itensReceita.reme_id = new ReceitaMedicaEntity();
		itensReceita.reme_id.reme_id = row["reme_id"];
		itensReceita.reme_id.reme_data = row["reme_data"];
		itensReceita.reme_id.ate_id = row["id_atendimento"];
		itensReceita.reme_id.pac_id = row["id_paciente"];

		itensReceita.med_id = new MedicamentoEntity();
		itensReceita.med_id.med_id = row["med_id"];
		itensReceita.med_id.med_nome = row["nome"];
		itensReceita.med_id.med_principioAtivo = row["principioAtivo"];
		itensReceita.med_id.med_modoDeConsumo = row["modoDeConsumo"];
		itensReceita.med_id.med_tipo = row["tipo"];
		itensReceita.med_id.med_unidadeDeMedida = row["unidadeDeMedida"];

		return itensReceita;
	}
}
