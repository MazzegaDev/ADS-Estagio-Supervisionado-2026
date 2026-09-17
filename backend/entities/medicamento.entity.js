import Base from "./base.entity.js";

export default class MedicamentoEntity extends Base {
	#med_id;
	#med_nome;
	#med_principioAtivo;
	#med_tipo; // ENUM("Interno", "Externo")
	#med_modoDeConsumo; //ENUM("Capsula", "Gotas", "Injetavel", "Comprimido", "Pomada", "Creme")
	#med_unidadeDeMedida;
	constructor(
		med_id,
		med_nome,
		med_principioAtivo,
		med_tipo,
		med_modoDeConsumo,
		med_unidadeDeMedida,
	) {
		super();
		this.#med_id = med_id;
		this.#med_nome = med_nome;
		this.#med_principioAtivo = med_principioAtivo;
		this.#med_tipo = med_tipo;
		this.#med_modoDeConsumo = med_modoDeConsumo;
		this.#med_unidadeDeMedida = med_unidadeDeMedida;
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

	get med_modoDeConsumo() {
		return this.#med_modoDeConsumo;
	}

	set med_modoDeConsumo(med_modoDeConsumo) {
		this.#med_modoDeConsumo = med_modoDeConsumo;
	}

	get med_unidadeDeMedida() {
		return this.#med_unidadeDeMedida;
	}

	set med_unidadeDeMedida(med_unidadeDeMedida) {
		this.#med_unidadeDeMedida = med_unidadeDeMedida;
	}

	static toMap(row) {
		return new MedicamentoEntity(
			row["id"],
			row["nome"],
			row["principioAtivo"],
			row["tipo"],
			row["modoDeConsumo"],
			row["unidadeDeMedida"],
		);
	}

	validar() {
		return (
			typeof this.#med_nome === "string" &&
			this.#med_nome.length > 0 &&
			typeof this.#med_modoDeConsumo === "string" &&
			this.#med_modoDeConsumo.length > 0 &&
			typeof this.#med_unidadeDeMedida === "string" &&
			this.#med_unidadeDeMedida.length > 0 &&
			typeof this.#med_principioAtivo === "string" &&
			this.#med_principioAtivo.length > 0 &&
			typeof this.#med_tipo === "string" &&
			this.#med_tipo.length > 0
		);
	}
}
