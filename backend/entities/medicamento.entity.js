import Base from "./base.entity.js";

export default class MedicamentoEntity extends Base {
	#med_id;
	#med_nome;
	#med_principioAtivo;
	constructor(med_id, med_nome, med_principioAtivo) {
		super();
		this.#med_id = med_id;
		this.#med_nome = med_nome;
		this.#med_principioAtivo = med_principioAtivo;
	}

	get med_id() {
		return this.#med_id;
	}
	set med_id(med_id) {
		this.#med_id = med_id;
	}

	get med_nome() {
		return this.#med_nome;
	}
	set med_nome(med_nome) {
		this.#med_nome = med_nome;
	}

	get med_principioAtivo() {
		return this.#med_principioAtivo;
	}
	set med_principioAtivo(med_principioAtivo) {
		this.#med_principioAtivo = med_principioAtivo;
	}

	static toMap(row) {
		return new MedicamentoEntity(row["id"], row["nome"], row["principioAtivo"]);
	}

	validar() {
		return (
			typeof this.#med_nome === "string" &&
			this.#med_nome.length > 0 &&
			typeof this.#med_principioAtivo === "string" &&
			this.#med_principioAtivo.length > 0
		);
	}
}
