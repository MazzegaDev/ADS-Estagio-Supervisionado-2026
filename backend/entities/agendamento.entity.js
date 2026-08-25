import Base from "./base.entity";

export default class AgendamentoEnt extends Base {
	#agen_id;
	#agen_dataHora;
	#agen_status; //Pendente, Confirmado, Finalizado, Cancelado
	#agen_tipo; //Avaliacao, Servico, Retorno
	#agen_observacoes

	#prof_id; //Profissional
	#pac_id; //Paciente

	constructor(
		agen_id,
		agen_dataHora,
		agen_status,
		prof_id,
		pac_id,
		agen_tipo,
		agen_observacoes
	) {
		super();
		this.#agen_id = agen_id;
		this.#agen_dataHora = agen_dataHora;
		this.#agen_status = agen_status;
		this.#prof_id = prof_id;
		this.#pac_id = pac_id;
		this.#agen_tipo = agen_tipo;
		this.#agen_observacoes = agen_observacoes;
	}

	get agen_id() {
		return this.#agen_id;
	}

	get agen_dataHora() {
		return this.#agen_dataHora;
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

	get agen_observacoes(){
		return this.#agen_observacoes;
	}

	get agen_tipo() {
		return this.#agen_tipo;
	}

	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	set agen_dataHora(agen_dataHora) {
		this.#agen_dataHora = agen_dataHora;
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

	set agen_tipo(agen_tipo) {
		this.#agen_tipo = agen_tipo;
	}

	set agen_observacoes(agen_observacoes){
		this.#agen_observacoes = agen_observacoes;
	}
}
