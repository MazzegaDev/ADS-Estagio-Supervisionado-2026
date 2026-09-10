"use client";

import Link from "next/link";
import { ArrowLeft, Save, PencilOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "react-hot-toast";
import { apiClient } from "../../../../utils/apiClient";

export default function FormUsuario({ usuario }) {
    const [alterar, setAlterar] = useState(false);
    const router = useRouter();

    // Refs para capturar os valores sem re-renderizar o componente
    const emailRef = useRef(null);
    const senhaRef = useRef(null);
    const perfilRef = useRef(null);

    useEffect(() => {
        if (usuario) {
            emailRef.current.value = usuario.usu_email;
            senhaRef.current.value = usuario.usu_senha; // Em produção, senhas não devem ser retornadas assim
            perfilRef.current.value = usuario.usu_perfil;
            setAlterar(true);
        }
    }, [usuario]);

    function obterDados() {
        return {
            usu_email: emailRef.current.value.trim(),
            usu_senha: senhaRef.current.value.trim(),
            usu_perfil: perfilRef.current.value,
        };
    }

    function validarDados({ usu_email, usu_senha, usu_perfil }) {
        if (!usu_email.includes("@") || !usu_senha || !usu_perfil) {
            toast.error("Preencha todos os campos corretamente");
            return false;
        }
        return true;
    }

    async function cadastrarUsuario(event) {
        event.preventDefault();
        const usuarioObj = obterDados();
        if (!validarDados(usuarioObj)) return;

        try {
            const response = await apiClient.post("/usuario", usuarioObj);
            if (response) {
                toast.success(response.msg || "Usuário cadastrado!");
                emailRef.current.value = "";
                senhaRef.current.value = "";
                perfilRef.current.value = "";
            }
        } catch (error) {
            console.log("Erro ao cadastrar", error);
        }
    }

    async function alterarUsuario(event) {
        event.preventDefault();
        const usuarioObj = { usu_id: usuario.usu_id, ...obterDados() };
        if (!validarDados(usuarioObj)) return;

        try {
            const response = await apiClient.put("/usuario", usuarioObj);
            if (response) {
                router.replace("/adm/usuarios");
                toast.success(response.msg || "Usuário atualizado!");
            }
        } catch (error) {
            console.log("Erro ao alterar", error);
        }
    }

    return (
        <div className="h-full w-full p-4 sm:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <Link href="/adm/usuarios" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]">
                        <ArrowLeft size={20} />
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-xl font-semibold text-[#514743]">
                            {alterar ? "Alterar usuário" : "Cadastrar usuário"}
                        </h1>
                        <button type="submit" form="form-usuario" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto">
                            {alterar ? <><PencilOff size={18} /> Alterar usuário</> : <><Save size={18} /> Cadastrar usuário</>}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col">
                    <form id="form-usuario" className="flex flex-1 flex-col p-5 sm:p-8" onSubmit={alterar ? alterarUsuario : cadastrarUsuario}>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <div className="flex flex-col gap-2">
                                <label htmlFor="email" className="text-sm font-semibold text-[#514743]">E-mail</label>
                                <input id="email" type="email" ref={emailRef} placeholder="Digite o e-mail" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="senha" className="text-sm font-semibold text-[#514743]">Senha</label>
                                <input id="senha" type="password" ref={senhaRef} placeholder="Digite a senha" className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d]" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="perfil" className="text-sm font-semibold text-[#514743]">Perfil</label>
                                <select id="perfil" ref={perfilRef} className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] shadow-sm outline-none transition focus:border-[#b9827d]">
                                    <option value="">Selecione...</option>
                                    <option value="Administrador">Administrador</option>
                                    <option value="Profissional">Profissional</option>
                                    <option value="Recepcionista">Recepcionista</option>
                                </select>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}