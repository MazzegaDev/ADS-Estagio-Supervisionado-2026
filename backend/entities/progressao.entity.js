import Base from "./base.entity.js";

export default class ProgressaoEntity extends Base {
	#prog_id;
	#data;
	#prog_descricao;
	#pac_id;
	#pro_id;
	#ate_id;
	#pro_nome;
	#fotos;

	constructor(
		prog_id,
		data,
		prog_descricao,
		pac_id,
		pro_id,
		ate_id = null,
		pro_nome = null,
		fotos = [],
	) {
		super();
		this.#prog_id = prog_id;
		this.#data = data;
		this.#prog_descricao = prog_descricao;
		this.#pac_id = pac_id;
		this.#pro_id = pro_id;
		this.#ate_id = ate_id;
		this.#pro_nome = pro_nome;
		this.#fotos = fotos;
	}

	get prog_id() {
		return this.#prog_id;
	}
	set prog_id(prog_id) {
		this.#prog_id = prog_id;
	}

	get data() {
		return this.#data;
	}
	set data(data) {
		this.#data = data;
	}

	get prog_descricao() {
		return this.#prog_descricao;
	}
	set prog_descricao(prog_descricao) {
		this.#prog_descricao = prog_descricao;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get pro_id() {
		return this.#pro_id;
	}
	set pro_id(pro_id) {
		this.#pro_id = pro_id;
	}

	get ate_id() {
		return this.#ate_id;
	}
	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get pro_nome() {
		return this.#pro_nome;
	}
	set pro_nome(pro_nome) {
		this.#pro_nome = pro_nome;
	}

	get fotos() {
		return this.#fotos;
	}
	set fotos(fotos) {
		this.#fotos = fotos;
	}

	static toMap(row) {
		let dataFormatada = row["data"];
		if (dataFormatada instanceof Date) {
			dataFormatada = [
				dataFormatada.getFullYear(),
				String(dataFormatada.getMonth() + 1).padStart(2, "0"),
				String(dataFormatada.getDate()).padStart(2, "0"),
			].join("-");
		} else if (typeof dataFormatada === "string") {
			dataFormatada = dataFormatada.slice(0, 10);
		}

		return new ProgressaoEntity(
			row["prog_id"] ?? row["id"],
			dataFormatada,
			row["prog_descricao"] ?? row["descricao"],
			row["pac_id"] ?? row["id_paciente"],
			row["pro_id"] ?? row["id_profissional"],
			row["ate_id"] ?? row["id_atendimento"] ?? null,
			row["pro_nome"] ?? row["profissional_nome"] ?? null,
			row["fotos"] ?? [],
		);
	}

	validar() {
		const dataValida =
			typeof this.#data === "string" &&
			/^\d{4}-\d{2}-\d{2}$/.test(this.#data) &&
			!Number.isNaN(Date.parse(`${this.#data}T00:00:00Z`)) &&
			new Date(`${this.#data}T00:00:00Z`).toISOString().slice(0, 10) === this.#data;

		return (
			Number.isInteger(Number(this.#pac_id)) &&
			Number(this.#pac_id) > 0 &&
			Number.isInteger(Number(this.#pro_id)) &&
			Number(this.#pro_id) > 0 &&
			dataValida &&
			typeof this.#prog_descricao === "string" &&
			this.#prog_descricao.trim().length > 0
		);
	}
}
