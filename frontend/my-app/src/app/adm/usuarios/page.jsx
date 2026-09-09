"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import toast, { Toaster } from "react-hot-toast";
import { Pencil, Trash2, SquarePlus, Users } from "lucide-react";

export default function UsuarioPage() {
    const [usuarios, setUsuarios] = useState([]);

    useEffect(() => {
        getUsuarios();
    }, []);

    async function getUsuarios() {
        try {
            const response = await apiClient.get("/usuario");
            if (response) setUsuarios(response);
        } catch (error) {
            console.log("Erro ao buscar usuários", error);
        }
    }

    async function deletarUsuario(id) {
        try {
            const response = await apiClient.delete(`/usuario/${id}`);
            if (response?.msg) {
                await getUsuarios();
                toast.success(response.msg);
            }
        } catch (error) {
            console.log("Erro ao deletar o usuário", error);
        }
    }

    return (
        <div className="w-full">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">

                <div className="bg-[#fefae0] px-5 py-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="mt-1 text-lg font-semibold text-[#514743]">Gerenciar Usuários</h1>
                        <Link href="/adm/usuarios/cadastrar" className="flex items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b]">
                            <SquarePlus size={19} /> Cadastrar usuário
                        </Link>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {!usuarios.length ? (
                        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3d6d2] text-[#b89555]">
                                <Users size={24} strokeWidth={1.8} />
                            </div>
                            <h2 className="mt-4 text-sm font-semibold text-[#514743]">Nenhum usuário cadastrado</h2>
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-[#eadbd7]">
                            <thead className="bg-[#fefae0]">
                                <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-[#514743]">
                                    <th className="px-5 py-3.5">ID</th>
                                    <th className="px-5 py-3.5">E-mail</th>
                                    <th className="px-5 py-3.5">Perfil</th>
                                    <th className="px-5 py-3.5 text-center">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#eadbd7]">
                                {usuarios.map((obj) => (
                                    <tr className="bg-white text-sm transition-colors hover:bg-[#fcf0ee]" key={obj.usu_id}>
                                        <td className="px-5 py-4 text-[#8b7b76]">{obj.usu_id}</td>
                                        <td className="px-5 py-4 font-medium text-[#514743]">{obj.usu_email}</td>
                                        <td className="px-5 py-4">
                                            <span className="inline-flex rounded-md bg-[#f3d6d2] px-2.5 py-1 text-xs font-semibold text-[#8b5f5b]">
                                                {obj.usu_perfil}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-center gap-3">
                                                <Link href={`/adm/usuarios/alterar/${obj.usu_id}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#d8a6a1] hover:bg-[#fcf0ee]">
                                                    <Pencil size={17} />
                                                </Link>
                                                <button type="button" onClick={() => deletarUsuario(obj.usu_id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#eadbd7] text-[#b89555] hover:border-[#e5b8b0] hover:bg-[#fcf0ee] hover:text-[#b05f58]">
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}