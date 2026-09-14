import Base from "./base.entity.js";

export default class MedicamentoEntity extends Base {
	#med_id;
	#med_nome;
	#med_principioAtivo;
	#med_modoDeUso;
	#med_tipo;
	constructor(med_id, med_nome, med_principioAtivo, med_modoDeUso, med_tipo) {
		super();
		this.#med_id = med_id;
		this.#med_nome = med_nome;
		this.#med_principioAtivo = med_principioAtivo;
		this.#med_modoDeUso = med_modoDeUso;
		this.#med_tipo = med_tipo;
	}

	get med_id() {
		return this.#med_id;
	}
	set med_id(med_id) {
		this.#med_id = med_id;
	}

	get med_tipo() {
		return this.#med_tipo;
	}
	set med_tipo(med_tipo) {
		this.#med_tipo = med_tipo;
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

	get med_modoDeUso() {
		return this.#med_modoDeUso;
	}

	set med_modoDeUso(med_modoDeUso) {
		this.#med_modoDeUso = med_modoDeUso;
	}

	static toMap(row) {
		return new MedicamentoEntity(row["id"], row["nome"], row["principioAtivo"], row["modoDeUso"], row["tipo"]);
	}

	validar() {
		return (
			typeof this.#med_nome === "string" &&
			this.#med_nome.length > 0 &&
			typeof this.#med_modoDeUso === "string" &&
			this.#med_modoDeUso.length > 0 &&
			typeof this.#med_principioAtivo === "string" &&
			this.#med_principioAtivo.length > 0 &&
			typeof this.#med_tipo === "string" &&
			this.#med_principioAtivo.length > 0
		);
	}
}
