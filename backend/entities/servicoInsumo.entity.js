import Base from "./base.entity.js";

export default class ServicoInsumoEntity extends Base {
	#servIns_id;
	#servIns_unidades;

	#serv_id;
	#ins_id;

	constructor(servIns_id, servIns_unidades, serv_id, ins_id) {
		super();
		this.#servIns_id = servIns_id;
		this.#servIns_unidades = servIns_unidades;
		this.#serv_id = serv_id;
		this.#ins_id = ins_id;
	}

	get servIns_id() {
		return this.#servIns_id;
	}

	set servIns_id(servIns_id) {
		this.#servIns_id = servIns_id;
	}

	get servIns_unidades() {
		return this.#servIns_unidades;
	}

	set servIns_unidades(servIns_unidades) {
		this.#servIns_unidades = servIns_unidades;
	}

	get serv_id() {
		return this.#serv_id;
	}

	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}

	get ins_id() {
		return this.#ins_id;
	}

	set ins_id(ins_id) {
		this.#ins_id = ins_id;
	}
}
