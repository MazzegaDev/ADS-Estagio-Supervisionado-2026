import Base from "./base.entity.js";

export default class TratamentoServicoEntity extends Base {
	#traServ_id;
	#tra_id;
	#serv_id;
	#traServ_valorUnitario;

	constructor(traServ_id, tra_id, serv_id, traServ_valorUnitario) {
		super();
		this.#traServ_id = traServ_id;
		this.#tra_id = tra_id;
		this.#serv_id = serv_id;
		this.#traServ_valorUnitario = traServ_valorUnitario;
	}

	get traServ_id() {
		return this.#traServ_id;
	}

	set traServ_id(traServ_id) {
		this.#traServ_id = traServ_id;
	}

	get tra_id() {
		return this.#tra_id;
	}

	set tra_id(tra_id) {
		this.#tra_id = tra_id;
	}

	get serv_id() {
		return this.#serv_id;
	}

	set serv_id(serv_id) {
		this.#serv_id = serv_id;
	}

	get traServ_valorUnitario() {
		return this.#traServ_valorUnitario;
	}

	set traServ_valorUnitario(traServ_valorUnitario) {
		this.#traServ_valorUnitario = traServ_valorUnitario;
	}
}
