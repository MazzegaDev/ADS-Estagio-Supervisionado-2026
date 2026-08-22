import Base from "./base.entity";

export default class AtendimentoEnt extends Base {
	#ate_id;
	#ate_dataAtendimento;
	#hora_inicio;
	#hora_fim;

	#pac_id; //Paciente que foi atendido
	#ava_id; //Avaliacao do paciente que foi usada
	#agen_id; //Agendamento que deu origem ao atendimento
	#prof_id; //Profissional que realizou o atendimento

	constructor(
		ate_id,
		ate_dataAtendimento,
		hora_inicio,
		hora_fim,
		pac_id,
		ava_id,
		agen_id,
		prof_id,
	) {
		super();
		this.#ate_id = ate_id;
		this.#ate_dataAtendimento = ate_dataAtendimento;
		this.#hora_inicio = hora_inicio;
		this.#hora_fim = hora_fim;
		this.#pac_id = pac_id;
		this.#ava_id = ava_id;
		this.#agen_id = agen_id;
		this.#prof_id = prof_id;
	}

	get ate_id() {
		return this.#ate_id;
	}

	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get ate_dataAtendimento() {
		return this.#ate_dataAtendimento;
	}

	set ate_dataAtendimento(ate_dataAtendimento) {
		this.#ate_dataAtendimento = ate_dataAtendimento;
	}

	get hora_inicio() {
		return this.#hora_inicio;
	}

	set hora_inicio(hora_inicio) {
		this.#hora_inicio = hora_inicio;
	}

	get hora_fim() {
		return this.#hora_fim;
	}

	set hora_fim(hora_fim) {
		this.#hora_fim = hora_fim;
	}

	get pac_id() {
		return this.#pac_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get ava_id() {
		return this.#ava_id;
	}

	set ava_id(ava_id) {
		this.#ava_id = ava_id;
	}

	get agen_id() {
		return this.#agen_id;
	}

	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	get prof_id() {
		return this.#prof_id;
	}

	set prof_id(prof_id) {
		this.#prof_id = prof_id;
	}
}
