import Base from "./base.entity.js";

export default class AgendamentoEntity extends Base {
    #age_id;
    #age_data;
    #age_status;
    #age_observacao;
    #age_id_profissional;
    #age_id_paciente;
    #age_tipo_agendamento; // Novo campo
    #age_servicos; // Array com os IDs dos serviços

    constructor(age_id, age_data, age_status, age_observacao, age_id_profissional, age_id_paciente, age_tipo_agendamento, age_servicos = []) {
        super();
        this.#age_id = age_id;
        this.#age_data = age_data;
        this.#age_status = age_status;
        this.#age_observacao = age_observacao;
        this.#age_id_profissional = age_id_profissional;
        this.#age_id_paciente = age_id_paciente;
        this.#age_tipo_agendamento = age_tipo_agendamento;
        this.#age_servicos = age_servicos;
    }

    get age_id() { return this.#age_id; }
    set age_id(age_id) { this.#age_id = age_id; }

    get age_data() { return this.#age_data; }
    set age_data(age_data) { this.#age_data = age_data; }

    get age_status() { return this.#age_status; }
    set age_status(age_status) { this.#age_status = age_status; }

    get age_observacao() { return this.#age_observacao; }
    set age_observacao(age_observacao) { this.#age_observacao = age_observacao; }

    get age_id_profissional() { return this.#age_id_profissional; }
    set age_id_profissional(age_id_profissional) { this.#age_id_profissional = age_id_profissional; }

    get age_id_paciente() { return this.#age_id_paciente; }
    set age_id_paciente(age_id_paciente) { this.#age_id_paciente = age_id_paciente; }

    get age_tipo_agendamento() { return this.#age_tipo_agendamento; }
    set age_tipo_agendamento(age_tipo_agendamento) { this.#age_tipo_agendamento = age_tipo_agendamento; }

    get age_servicos() { return this.#age_servicos; }
    set age_servicos(age_servicos) { this.#age_servicos = age_servicos; }

    static toMap(row) {
        return new AgendamentoEntity(
            row["id"], 
            row["data"], 
            row["status"], 
            row["observacao"], 
            row["id_profissional"], 
            row["id_paciente"],
            row["tipo_agendamento"] 
        );
    }

    validar() {
        return this.#age_data && this.#age_id_profissional > 0 && this.#age_id_paciente > 0 && this.#age_tipo_agendamento;
    }
}