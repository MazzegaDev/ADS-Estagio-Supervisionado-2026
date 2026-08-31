import Base from "./base.entity";

export default class InsumoEntity extends Base {
	#ins_id;
	#ins_nome;
	#ins_quantidade;

	constructor(ins_id, ins_nome, ins_quantidade) {
		super();
		this.#ins_id = ins_id;
		this.#ins_nome = ins_nome;
		this.#ins_quantidade = ins_quantidade;
	}

	get ins_id() {
		return this.#ins_id;
	}
	set ins_id(ins_id) {
		this.#ins_id = ins_id;
	}
   
	get ins_nome() {
		return this.#ins_nome;
	}
	set ins_nome(ins_nome) {
		this.#ins_nome = ins_nome;
	}

	get ins_quantidade() {
		return this.#ins_quantidade;
	}
	set ins_quantidade(ins_quantidade) {
		this.#ins_quantidade = ins_quantidade;
	}
}
