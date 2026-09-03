import ServicoInsumoEntity from "../entities/servicoInsumo.entity.js";
import ServicoEntity from "../entities/servico.entity.js";
import InsumoEntity from "../entities/insumo.entity.js";

import DataBase from "../database/db.js";

export default class ServicoInsumoRepository {
	#db;
	constructor() {
		this.#db = new DataBase();
	}

	//Metodo que retorna quais serviços usaram quais insumos
	async listarServicoInsumo() {
		const sql = `
         select * from ServicoInsumo 
         inner join servico
         on ServicoInsumo.id_servico = servico.id
         inner join Insumos
         on ServicoInsumo.id_insumo = Insumos.id
      `;
		let servicoInsumos = [];

		let rows = await this.#db.ExecutaComandoNonQuery(sql);

		for (const row of rows) {
			servicoInsumos.push(this.toMap(row));
		}

      return servicoInsumos;
	}

	toMap(row) {
		//servicoInsumo
		let servicoInsumoEntity = new ServicoInsumoEntity();
		servicoInsumoEntity.servIns_id = row["id"];
		servicoInsumoEntity.servIns_unidades = row["unidades"];

		//servico
		servicoInsumoEntity.serv_id = new ServicoEntity();
		servicoInsumoEntity.serv_id.serv_id = row["id"];
		servicoInsumoEntity.serv_id.serv_nome = row["nome"];
		servicoInsumoEntity.serv_id.serv_duracao = row["duracao"];
		servicoInsumoEntity.serv_id.serv_valor = row["valor"];

		//insumo
		servicoInsumoEntity.ins_id = new InsumoEntity();
		servicoInsumoEntity.ins_id.ins_id = row["id"];
		servicoInsumoEntity.ins_id.ins_nome = row["nome"];
		servicoInsumoEntity.ins_id.ins_quantidade = row["quantidade"];

		return servicoInsumoEntity;
	}
}
