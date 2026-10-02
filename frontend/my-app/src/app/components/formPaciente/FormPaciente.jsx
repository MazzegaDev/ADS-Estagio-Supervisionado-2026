"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormPaciente({ paciente }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();

    const nomeRef = useRef(null);
    const cpfRef = useRef(null);
    const dataNascimentoRef = useRef(null);
    const telefoneRef = useRef(null);
    const observacoesRef = useRef(null);

    useEffect(() => {
        if (paciente) {
            nomeRef.current.value = paciente.pac_nome || "";
            cpfRef.current.value = paciente.pac_cpf || "";

            if (paciente.pac_dataNascimento) {
                dataNascimentoRef.current.value = paciente.pac_dataNascimento.split('T')[0];
            }

            telefoneRef.current.value = paciente.pac_telefone || "";
            observacoesRef.current.value = paciente.pac_observacoes || "";
            setAlterar(true);
        }
    }, [paciente]);

    function mascaraCPF(event) {
        let valor = event.target.value.replace(/\D/g, ""); // Remove tudo que não é número
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
        valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        event.target.value = valor;
    }

    function mascaraTelefone(event) {
        let valor = event.target.value.replace(/\D/g, "");
        valor = valor.replace(/(\d{2})(\d)/, "($1) $2");
        valor = valor.replace(/(\d{4,5})(\d{4})$/, "$1-$2");
        event.target.value = valor;
    }

    function obterDados() {
        return {
            pac_nome: nomeRef.current.value.trim(),
            pac_cpf: cpfRef.current.value.replace(/\D/g, ""),
            pac_dataNascimento: dataNascimentoRef.current.value,
            pac_telefone: telefoneRef.current.value.trim(),
            pac_observacoes: observacoesRef.current.value.trim()
        };
    }

    function validarDados(dados) {
        if (!dados.pac_nome || !dados.pac_cpf) {
            toast.error("Preencha ao menos o nome e o CPF do paciente.");
            return false;
        }

        if (dados.pac_dataNascimento) {
            const dataEscolhida = new Date(dados.pac_dataNascimento);
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            if (dataEscolhida > hoje) {
                toast.error("A data de nascimento não pode ser no futuro.");
                return false;
            }
        }

        return true;
    }

    async function cadastrarPaciente(event) {
        event.preventDefault();
        const dados = obterDados();
        if (!validarDados(dados)) return;

        try {
            const response = await apiClient.post("/paciente", dados);
            if (response) {
                toast.success(response.msg || "Paciente cadastrado com sucesso!");
                router.push("/adm/pacientes");
            }
        } catch (error) {
            console.log("Erro ao cadastrar paciente", error);
        }
    }

    async function alterarPaciente(event) {
        event.preventDefault();
        const dados = { pac_id: paciente.pac_id, ...obterDados() };
        if (!validarDados(dados)) return;

        try {
            const response = await apiClient.put("/paciente", dados);
            if (response) {
                toast.success(response.msg || "Paciente atualizado com sucesso!");
                router.push("/adm/pacientes");
            }
        } catch (error) {
            console.log("Erro ao alterar paciente", error);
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
                        <button type="submit" form="form-paciente" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Alterar</> : <><Save size={18} /> Cadastrar</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-paciente" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={alterar ? alterarPaciente : cadastrarPaciente}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">

                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-sm font-semibold text-[#514743]">Nome Completo *</label>
                                <input type="text" ref={nomeRef} placeholder="Ex: Maria Silva" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">CPF *</label>
                                <input
                                    type="text"
                                    ref={cpfRef}
                                    onChange={mascaraCPF}
                                    placeholder="000.000.000-00"
                                    maxLength="14"
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Telefone</label>
                                <input
                                    type="text"
                                    ref={telefoneRef}
                                    onChange={mascaraTelefone}
                                    placeholder="(00) 00000-0000"
                                    maxLength="15"
                                    className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
                                />
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-4">
                                <label className="text-sm font-semibold text-[#514743]">Data de Nascimento</label>
                                <input type="date" ref={dataNascimentoRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] lg:w-1/4" />
                            </div>

                            <div className="flex flex-col gap-2 md:col-span-2 lg:col-span-4">
                                <label className="text-sm font-semibold text-[#514743]">Observações / Histórico Base</label>
                                <textarea ref={observacoesRef} rows="4" placeholder="Alergias, notas médicas iniciais..." className="w-full resize-none rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"></textarea>
                            </div>

                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}