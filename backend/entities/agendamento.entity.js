import Base from "./base.entity.js";

export default class AgendamentoEntity extends Base {
    #age_id;
    #age_data;
    #age_hora;
    #age_status;
    #age_observacao;
    #age_id_profissional;
    #age_id_paciente;
    #age_tipo_agendamento; // Novo campo
    #age_id_tratamento; // Vinculo com Tratamento
    #age_servicos; // Array com os IDs dos serviços
    #tratamento_nome;
    #tratamento_valor_total;
    #tratamento_quantidade_sessoes;

    constructor(age_id, age_data, age_status, age_observacao, age_id_profissional, age_id_paciente, age_tipo_agendamento, age_servicos = [], age_id_tratamento = null, age_hora = null) {
        super();
        this.#age_id = age_id;
        this.#age_data = age_data;
        this.#age_hora = age_hora;
        this.#age_status = age_status;
        this.#age_observacao = age_observacao;
        this.#age_id_profissional = age_id_profissional;
        this.#age_id_paciente = age_id_paciente;
        this.#age_tipo_agendamento = age_tipo_agendamento;
        this.#age_servicos = age_servicos;
        this.#age_id_tratamento = age_id_tratamento;
    }

    get age_id() { return this.#age_id; }
    set age_id(age_id) { this.#age_id = age_id; }

    get age_data() { return this.#age_data; }
    set age_data(age_data) { this.#age_data = age_data; }

    get age_hora() { return this.#age_hora; }
    set age_hora(age_hora) { this.#age_hora = age_hora; }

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

    get age_id_tratamento() { return this.#age_id_tratamento; }
    set age_id_tratamento(age_id_tratamento) { this.#age_id_tratamento = age_id_tratamento; }

    get age_servicos() { return this.#age_servicos; }
    set age_servicos(age_servicos) { this.#age_servicos = age_servicos; }

    get tratamento_nome() { return this.#tratamento_nome; }
    set tratamento_nome(tratamento_nome) { this.#tratamento_nome = tratamento_nome; }

    get tratamento_valor_total() { return this.#tratamento_valor_total; }
    set tratamento_valor_total(tratamento_valor_total) { this.#tratamento_valor_total = tratamento_valor_total; }

    get tratamento_quantidade_sessoes() { return this.#tratamento_quantidade_sessoes; }
    set tratamento_quantidade_sessoes(tratamento_quantidade_sessoes) { this.#tratamento_quantidade_sessoes = tratamento_quantidade_sessoes; }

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

        let horaFormatada = row["age_hora"];
        if (horaFormatada) {
            horaFormatada = String(horaFormatada).slice(0, 8);
        }

        const entidade = new AgendamentoEntity(
            row["id"],
            dataFormatada,
            row["status"],
            row["observacao"],
            row["id_profissional"],
            row["id_paciente"],
            row["tipo_agendamento"],
            [],
            row["id_tratamento"] ?? null,
            horaFormatada
        );
        if (row["tratamento_nome"]) entidade.tratamento_nome = row["tratamento_nome"];
        if (row["tratamento_valor_total"] != null) entidade.tratamento_valor_total = row["tratamento_valor_total"];
        if (row["tratamento_quantidade_sessoes"] != null) entidade.tratamento_quantidade_sessoes = row["tratamento_quantidade_sessoes"];
        return entidade;
    }

    validar() {
        const horaValida = typeof this.#age_hora === "string"
            && /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(this.#age_hora);
        const bloqueioAdministrativo = this.#age_tipo_agendamento === "Bloqueio Administrativo";

        return Boolean(
            this.#age_data
            && horaValida
            && this.#age_id_profissional > 0
            && (bloqueioAdministrativo || this.#age_id_paciente > 0)
            && this.#age_tipo_agendamento
        );
    }
}
