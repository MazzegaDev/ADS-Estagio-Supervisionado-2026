"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiClient, ApiClient } from "../../../../utils/apiClient";
import { toast, Toaster } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function FormProfissional({ profissional }) {

    const [alterar, setAlterar] = useState(false);
    const [usuarios, setUsuarios] = useState([]);
    const router = useRouter();

    const nomeRef = useRef(null);
    const cpfRef = useRef(null);
    const telefoneRef = useRef(null);
    const especialidadeRef = useRef(null);
    const usuarioIdRef = useRef(null);

    useEffect(() => {
        buscarUsuarios();
        if (profissional) {
            nomeRef.current.value = profissional.pro_nome;
            cpfRef.current.value = profissional.pro_cpf;
            telefoneRef.current.value = profissional.pro_telefone;
            especialidadeRef.current.value = profissional.pro_especialidade;
            usuarioIdRef.current.value = profissional.usu_id;
            setAlterar(true);
        }
    }, [profissional]);

    async function buscarUsuarios() {
        try {
            const response = await ApiClient.get("/usuario");
            if (response) {
                setUsuarios(response);
            }
        } catch (error) {
            console.log("Erro ao buscar Usuários", error);
        }
    }

    function obterDados() {
        return {
            pro_nome: nomeRef.current.value.trim(),
            pro_cpf: cpfRef.current.value.trim(),
            pro_telefone: telefoneRef.current.value.trim(),
            pro_especialidade: especialidadeRef.current.value.trim(),
            usu_id: Number(usuarioIdRef.current.value),
        };
    }

    function validarDados(dados){
        if(!dados.pro_nome || !dados.pro_cpf || !dados.pro_telefone || !dados.pro_especialidade || !dados.usu_id){
            toast.error("Preencha todos os campos e vincule um usuário.");
            return false;
        }
        return true;
    }

    async function cadastrarProfissional(event){
        event.preventDefault();
        const dados = obterDados();
        if(!validarDados(dados))return;

        try{
            const response = await ApiClient.post("/profissional", dados);
            if(response){
                toast.success(response.msg || "Profissional Cadastrado!");
                router.replace("/adm/profissionais");
                event.target.reset();
            }
        }catch(error){
            console.log("Erro ao Cadastrar", error);
        }

    }

    async function alterarProfissional(event) {
        event.preventDefault();
        const dados = {pro_id: profissional.pro_id, ...obterDados()};
        if(!validarDados(dados))return;

        try{
            const response = await ApiClient.put("/profissional", dados);
            if(response){
                router.replace("/adm/profissionais");
                toast.success(response.msg || "Profissional Atualizado!");
            }
        }catch(error){
            console.log("Erro ao Alterar", error);
        }
    }





    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link href="/adm/profissionais" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar profissional" : "Cadastrar profissional"}
                        </h1>
                        <button type="submit" form="form-profissional" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Alterar</> : <><Save size={18} /> Cadastrar</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-profissional" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={alterar ? alterarProfissional : cadastrarProfissional}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Nome</label>
                                <input type="text" ref={nomeRef} placeholder="Nome completo" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">CPF</label>
                                <input type="text" ref={cpfRef} placeholder="000.000.000-00" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Telefone</label>
                                <input type="text" ref={telefoneRef} placeholder="(00) 00000-0000" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Especialidade</label>
                                <input type="text" ref={especialidadeRef} placeholder="Ex: Fisioterapeuta" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-semibold text-[#514743]">Usuário Vinculado (Acesso)</label>
                                <select ref={usuarioIdRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]">
                                    <option value="">Selecione uma conta...</option>
                                    {usuarios.map(usu => (
                                        <option key={usu.usu_id} value={usu.usu_id}>{usu.usu_email}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}