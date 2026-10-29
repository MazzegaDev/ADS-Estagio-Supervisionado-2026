import ReceitaMedicaEntity from "../entities/receitaMedica.entity.js";
import ItensReceitaMedicaEntity from "../entities/itensReceitaMedica.entity.js";
import MedicamentoEntity from "../entities/medicamento.entity.js";

import DataBase from "../database/db.js";
import PacienteEntity from "../entities/paciente.entity.js";

export default class ReceitaMedicaRepository {
	#db;

	set db(db) {
		this.#db = db;
	}

	constructor() {
		this.#db = new DataBase();
	}

	//Metodos da receita
	async consultarReceitas() {
		const sql = `SELECT
							Receita_Medica.id AS reme_id,
							Receita_Medica.data AS reme_data,
							Receita_Medica.id_atendimento AS id_atendimento,

							paciente.id AS pac_id,
							paciente.nome AS pac_nome
						FROM Receita_Medica
						
						INNER JOIN paciente
						ON Receita_Medica.id_paciente = paciente.id`;

		let receitaMedica = [];

		const rows = await this.#db.ExecutaComando(sql);
		console.log("ROWS Receita:", rows);

		for (const row of rows) {
			receitaMedica.push(this.toMapReceita(row));
		}

		return receitaMedica;
	}

	//Deve ser invocado primeiro
	async criarReceitaMedica(data) {
		const sql = "insert into Receita_Medica (data, id_atendimento, id_paciente) values (?, ?, ?)";
		const values = [data.reme_data, data.ate_id, data.pac_id];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async listarReceitaPorId(id) {
		const sql = `SELECT
							Receita_Medica.id AS reme_id,
							Receita_Medica.data AS reme_data,
							Receita_Medica.id_atendimento AS id_atendimento,
							paciente.id AS pac_id,
							paciente.nome AS pac_nome
						FROM Receita_Medica
						INNER JOIN paciente
							ON Receita_Medica.id_paciente = paciente.id
						WHERE Receita_Medica.id = ?`;
		const value = [id];
		const rows = await this.#db.ExecutaComando(sql, value);

		if (rows.length > 0) {
			const row = rows[0];
			const receita = this.toMapReceita(row);

			return receita;
		}

		return null;
	}

	async consultarReceitaPorAtendimentoId(atendimentoId) {
		const sql = `SELECT id, data, id_atendimento, id_paciente FROM Receita_Medica WHERE id_atendimento = ?`;
		const rows = await this.#db.ExecutaComando(sql, [atendimentoId]);
		return rows.length > 0 ? rows[0] : null;
	}

	//Metodos itens receita
	async obterItensDaReceita(id) {
		const sql = `SELECT
							ItensReceita.id AS itreme_id,
							ItensReceita.dosagem AS itreme_dosagem,
							ItensReceita.observacao AS itreme_observacao,
							ItensReceita.tempoConsumo AS itreme_tempoConsumo,
							

							Medicamentos.id AS med_id,
														Medicamentos.principioAtivo AS med_principioAtivo,
							Medicamentos.tipo AS med_tipo,
							Medicamentos.modoDeConsumo AS med_modoDeConsumo,
							Medicamentos.unidadeDeMedida AS med_unidadeDeMedida

						FROM ItensReceita
							INNER JOIN Medicamentos
								ON ItensReceita.id_medicamento = Medicamentos.id
						WHERE ItensReceita.id_receita_medica = ?
						`;

		let itensReceita = [];
		const values = [id];
		const rows = await this.#db.ExecutaComando(sql, values);
		console.log("ROWS ItensReceita:", rows);

		for (const row of rows) {
			itensReceita.push(this.toMapItensReceita(row));
		}

		return itensReceita;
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

	async alterarItensReceita(data) {
		const sql = `UPDATE ItensReceita (dosagem, observacao, tempoConsumo id_medicamento, id) set dosagem = ?, observacao = ?, tempoConsumo = ?, id_medicamento = ? where id = ?`;
		const values = [
			data.itreme_dosagem,
			data.itreme_observacao,
			data.itreme_tempoConsumo,
			data.med_id,
			data.id,
		];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async deletarItensReceita(id) {
		const sql = `DELETE FROM ItensReceita where id = ?`;
		const values = [id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async obterItenReceita(id) {
		const sql = `SELECT
							ItensReceita.id AS itreme_id,
							ItensReceita.dosagem AS itreme_dosagem,
							ItensReceita.observacao AS itreme_observacao,
							ItensReceita.tempoConsumo AS itreme_tempoConsumo,
							

							Medicamentos.id AS med_id,
														Medicamentos.principioAtivo AS med_principioAtivo,
							Medicamentos.tipo AS med_tipo,
							Medicamentos.modoDeConsumo AS med_modoDeConsumo,
							Medicamentos.unidadeDeMedida AS med_unidadeDeMedida

						FROM ItensReceita
							INNER JOIN Medicamentos
								ON ItensReceita.id_medicamento = Medicamentos.id
						WHERE ItensReceita.id = ?
						`;
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.length > 0) {
			const row = rows[0];
			const itenReceita = this.toMapItensReceita(row);

			return itenReceita;
		}

		return null;
	}

	toMapReceita(row) {
		let receitaMedica = new ReceitaMedicaEntity();
		receitaMedica.reme_id = row["reme_id"];
		receitaMedica.reme_data = row["reme_data"];
		receitaMedica.ate_id = row["id_atendimento"];

		receitaMedica.pac_id = new PacienteEntity();
		receitaMedica.pac_id.pac_id = row["pac_id"];
		receitaMedica.pac_id.pac_nome = row["pac_nome"];
		return receitaMedica;
	}

	toMapItensReceita(row) {
		let itensReceita = new ItensReceitaMedicaEntity();

		itensReceita.itreme_id = row["itreme_id"];
		itensReceita.itreme_dosagem = row["itreme_dosagem"];
		itensReceita.itreme_observacao = row["itreme_observacao"];
		itensReceita.itreme_tempoConsumo = row["itreme_tempoConsumo"];

		itensReceita.med_id = new MedicamentoEntity();
		itensReceita.med_id.med_id = row["med_id"];
		itensReceita.med_id.med_principioAtivo = row["med_principioAtivo"];
		itensReceita.med_id.med_modoDeConsumo = row["med_modoDeConsumo"];
		itensReceita.med_id.med_tipo = row["med_tipo"];
		itensReceita.med_id.med_unidadeDeMedida = row["med_unidadeDeMedida"];

		return itensReceita;
	}
}
