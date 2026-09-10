import InsumoEntity from "../entities/insumo.entity.js";
import DataBase from "../database/db.js";

export default class InsumoRepository {
	#db;
	constructor() {
		this.#db = new DataBase();
	}

	async cadastrar(insumoData) {
		const sql = "insert into Insumos (nome, quantidade) values (?, ?)";

		const values = [insumoData.ins_nome, insumoData.ins_quantidade];

		const result = await this.#db.ExecutaComandoLastInserted(sql, values);

		return result;
	}

	async consultar() {
		const sql = "select * from Insumos";
		let insumos = [];

		const rows = await this.#db.ExecutaComando(sql);

		for (const row of rows) {
			insumos.push(this.toMap(row));
		}

		return insumos;
	}

	async consultarPorId(id) {
		const sql = "select * from Insumos where id = ?";
		const values = [id];

		const rows = await this.#db.ExecutaComando(sql, values);

		if (rows.length > 0) {
			const row = rows[0];

			let insumo = this.toMap(row);

			return insumo;
		}

		return null;
	}

	async listarPorNome(nome) {
		const sql = "select * from Insumos where nome like ?";
		const value = [`%${nome}%`];

		const rows = await this.#db.ExecutaComando(sql, value);

		if (rows.length > 0) {
			let row = rows[0];
			let insumo = this.toMap(row);

			return insumo;
		}

		return null;
	}

	async atualizar(insumoData) {
		const sql = "update Insumos set nome = ?, quantidade = ? where id = ?";
		const values = [insumoData.ins_nome, insumoData.ins_quantidade, insumoData.ins_id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async deletar(id) {
		const sql = "delete from Insumos where id = ?";
		const values = [id];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	async registrarConsumo(consumoData) {
		const sql = "insert into ServicoInsumo (unidades, id_servico, id_insumo) values (?, ?, ?)";
		const values = [
			consumoData.servIns_unidades,
			consumoData.serv_id.serv_id,
			consumoData.ins_id.ins_id,
		];

		const result = await this.#db.ExecutaComandoNonQuery(sql, values);

		return result;
	}

	toMap(row) {
		let insumo = new InsumoEntity();
		insumo.ins_id = row["id"];
		insumo.ins_nome = row["nome"];
		insumo.ins_quantidade = row["quantidade"];

		return insumo;
	}
}
