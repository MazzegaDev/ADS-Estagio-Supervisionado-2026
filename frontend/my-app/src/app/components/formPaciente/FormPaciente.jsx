"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";
import {
    formatarCPF,
    formatarTelefone,
    obterDigitos,
    validarCPF,
    validarTelefone,
} from "../../../../utils/cadastroValidation.mjs";
import styles from "../cadastroForm.module.css";

export default function FormPaciente({ paciente }) {
    const [alterar, setAlterar] = useState(false);
    const [erros, setErros] = useState({});
    const [salvando, setSalvando] = useState(false);
    const router = useRouter();

    const nomeRef = useRef(null);
    const cpfRef = useRef(null);
    const dataNascimentoRef = useRef(null);
    const telefoneRef = useRef(null);
    const observacoesRef = useRef(null);

    useEffect(() => {
        if (paciente) {
            nomeRef.current.value = paciente.pac_nome || "";
            cpfRef.current.value = formatarCPF(paciente.pac_cpf || "");

            if (paciente.pac_dataNascimento) {
                dataNascimentoRef.current.value = paciente.pac_dataNascimento.split('T')[0];
            }

            telefoneRef.current.value = formatarTelefone(paciente.pac_telefone || "");
            observacoesRef.current.value = paciente.pac_observacoes || "";
            setAlterar(true);
        }
    }, [paciente]);

    function mascaraCPF(event) {
        event.target.value = formatarCPF(event.target.value);
    }

    function mascaraTelefone(event) {
        event.target.value = formatarTelefone(event.target.value);
    }

    function obterDados() {
        return {
            pac_nome: nomeRef.current.value.trim(),
            pac_cpf: obterDigitos(cpfRef.current.value),
            pac_dataNascimento: dataNascimentoRef.current.value,
            pac_telefone: telefoneRef.current.value.trim(),
            pac_observacoes: observacoesRef.current.value.trim()
        };
    }

    function validarDados(dados) {
        const novosErros = {};
        if (!dados.pac_nome) novosErros.nome = "Informe o nome completo.";
        if (!dados.pac_cpf) {
            novosErros.cpf = "Informe o CPF.";
        } else if (!validarCPF(dados.pac_cpf)) {
            novosErros.cpf = "Informe um CPF válido.";
        }
        if (dados.pac_telefone && !validarTelefone(dados.pac_telefone)) {
            novosErros.telefone = "Informe um telefone com 10 ou 11 dígitos.";
        }

        if (dados.pac_dataNascimento) {
            const dataEscolhida = new Date(dados.pac_dataNascimento);
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            if (dataEscolhida > hoje) {
                novosErros.dataNascimento = "A data de nascimento não pode ser no futuro.";
            }
        }

        setErros(novosErros);
        const primeiroCampoComErro = ["nome", "cpf", "telefone", "dataNascimento"]
            .find((campo) => novosErros[campo]);
        if (primeiroCampoComErro) {
            const refs = {
                nome: nomeRef,
                cpf: cpfRef,
                telefone: telefoneRef,
                dataNascimento: dataNascimentoRef,
            };
            refs[primeiroCampoComErro].current?.focus();
            return false;
        }
        return true;
    }

    function validarCampo(campo) {
        const dados = obterDados();
        let mensagem = "";
        if (campo === "nome" && !dados.pac_nome) {
            mensagem = "Informe o nome completo.";
        } else if (campo === "cpf") {
            if (!dados.pac_cpf) mensagem = "Informe o CPF.";
            else if (!validarCPF(dados.pac_cpf)) mensagem = "Informe um CPF válido.";
        } else if (campo === "telefone" && dados.pac_telefone && !validarTelefone(dados.pac_telefone)) {
            mensagem = "Informe um telefone com 10 ou 11 dígitos.";
        } else if (campo === "dataNascimento" && dados.pac_dataNascimento) {
            const dataEscolhida = new Date(dados.pac_dataNascimento);
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            if (dataEscolhida > hoje) mensagem = "A data de nascimento não pode ser no futuro.";
        }
        setErros((atuais) => ({ ...atuais, [campo]: mensagem }));
    }

    async function cadastrarPaciente(event) {
        event.preventDefault();
        if (salvando) return;
        const dados = obterDados();
        if (!validarDados(dados)) return;

        setSalvando(true);
        try {
            const response = await apiClient.post("/paciente", dados);
            if (response) {
                toast.success(response.msg || "Paciente cadastrado com sucesso!");
                router.push("/adm/pacientes");
            }
        } catch (error) {
            console.log("Erro ao cadastrar paciente", error);
            toast.error(error.message || "Não foi possível cadastrar o paciente.");
        } finally {
            setSalvando(false);
        }
    }

    async function alterarPaciente(event) {
        event.preventDefault();
        if (salvando) return;
        const dados = { pac_id: paciente.pac_id, ...obterDados() };
        if (!validarDados(dados)) return;

        setSalvando(true);
        try {
            const response = await apiClient.put("/paciente", dados);
            if (response) {
                toast.success(response.msg || "Paciente atualizado com sucesso!");
                router.push("/adm/pacientes");
            }
        } catch (error) {
            console.log("Erro ao alterar paciente", error);
            toast.error(error.message || "Não foi possível atualizar o paciente.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link href="/adm/pacientes" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar Paciente" : "Cadastrar Paciente"}
                        </h1>
                        <button type="submit" form="form-paciente" disabled={salvando} className={`flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto ${salvando ? styles.disabledButton : ""}`}>
                            {salvando ? "Salvando..." : alterar ? <><PencilOff size={18} /> Alterar</> : <><Save size={18} /> Cadastrar</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-paciente" noValidate className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={alterar ? alterarPaciente : cadastrarPaciente}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">

                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label htmlFor="paciente-nome" className="text-sm font-semibold text-[#514743]">Nome Completo *</label>
                                <input id="paciente-nome" type="text" ref={nomeRef} onBlur={() => validarCampo("nome")} aria-invalid={Boolean(erros.nome)} aria-describedby={erros.nome ? "paciente-nome-erro" : undefined} placeholder="Ex: Maria Silva" className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.nome ? styles.invalidField : ""}`} />
                                {erros.nome && <span id="paciente-nome-erro" className={styles.fieldError}>{erros.nome}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="paciente-cpf" className="text-sm font-semibold text-[#514743]">CPF *</label>
                                <input
                                    type="text"
                                    id="paciente-cpf"
                                    ref={cpfRef}
                                    onChange={mascaraCPF}
                                    onBlur={() => validarCampo("cpf")}
                                    inputMode="numeric"
                                    placeholder="000.000.000-00"
                                    maxLength={14}
                                    aria-invalid={Boolean(erros.cpf)}
                                    aria-describedby={erros.cpf ? "paciente-cpf-erro" : undefined}
                                    className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.cpf ? styles.invalidField : ""}`}
                                />
                                {erros.cpf && <span id="paciente-cpf-erro" className={styles.fieldError}>{erros.cpf}</span>}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label htmlFor="paciente-telefone" className="text-sm font-semibold text-[#514743]">Telefone</label>
                                <input
                                    id="paciente-telefone"
                                    ref={telefoneRef}
                                    onChange={mascaraTelefone}
                                    onBlur={() => validarCampo("telefone")}
                                    type="tel"
                                    inputMode="numeric"
                                    placeholder="(18) 99999-9999"
                                    maxLength={15}
                                    aria-invalid={Boolean(erros.telefone)}
                                    aria-describedby={erros.telefone ? "paciente-telefone-erro" : undefined}
                                    className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.telefone ? styles.invalidField : ""}`}
                                />
                                {erros.telefone && <span id="paciente-telefone-erro" className={styles.fieldError}>{erros.telefone}</span>}
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-4">
                                <label htmlFor="paciente-data-nascimento" className="text-sm font-semibold text-[#514743]">Data de Nascimento</label>
                                <input id="paciente-data-nascimento" type="date" ref={dataNascimentoRef} onBlur={() => validarCampo("dataNascimento")} aria-invalid={Boolean(erros.dataNascimento)} aria-describedby={erros.dataNascimento ? "paciente-data-nascimento-erro" : undefined} className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] lg:w-1/4 ${styles.numericInput} ${erros.dataNascimento ? styles.invalidField : ""}`} />
                                {erros.dataNascimento && <span id="paciente-data-nascimento-erro" className={styles.fieldError}>{erros.dataNascimento}</span>}
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-4">
                                <label htmlFor="paciente-observacoes" className="text-sm font-semibold text-[#514743]">Observações / Histórico Base</label>
                                <textarea id="paciente-observacoes" ref={observacoesRef} rows="4" placeholder="Alergias, notas médicas iniciais..." className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"></textarea>
                            </div>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}