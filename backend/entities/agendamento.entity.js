import Base from "./base.entity";

export default class AgendamentoEnt extends Base {
	#agen_id;
	#agen_diaAgendamento;
	#agen_horaAgendamento;
	#agen_status; //Agendado, EmAvaliacao, Finalizado, Cancelado
	#agen_tipo; //Agendamento, ReAgendamento

	#prof_id; //Profissional
	#pac_id; //Paciente

	constructor(
		agen_id,
		agen_diaAgendamento,
		agen_horaAgendamento,
		agen_status,
		prof_id,
		pac_id,
		agen_tipo,
	) {
		super();
		this.#agen_id = agen_id;
		this.#agen_diaAgendamento = agen_diaAgendamento;
		this.#agen_horaAgendamento = agen_horaAgendamento;
		this.#agen_status = agen_status;
		this.#prof_id = prof_id;
		this.#pac_id = pac_id;
		this.#agen_tipo = agen_tipo;
	}

	get agen_id() {
		return this.#agen_id;
	}

	get agen_diaAgendamento() {
		return this.#agen_diaAgendamento;
	}

	get agen_horaAgendamento() {
		return this.#agen_horaAgendamento;
	}

	get agen_status() {
		return this.#agen_status;
	}

	get prof_id() {
		return this.#prof_id;
	}

	get pac_id() {
		return this.#pac_id;
	}

	get agen_tipo(){
		return this.#agen_tipo;
	}

	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	set agen_diaAgendamento(agen_diaAgendamento) {
		this.#agen_diaAgendamento = agen_diaAgendamento;
	}

	set agen_horaAgendamento(agen_horaAgendamento) {
		this.#agen_horaAgendamento = agen_horaAgendamento;
	}

	set agen_status(agen_status) {
		this.#agen_status = agen_status;
	}

	set prof_id(prof_id) {
		this.#prof_id = prof_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	set agen_tipo(agen_tipo){
		this.#agen_tipo = agen_tipo;
	}
}
