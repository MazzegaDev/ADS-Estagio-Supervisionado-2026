"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import { toast, Toaster } from "react-hot-toast";
import { ArrowLeft, PencilOff, Save } from "lucide-react";
import Link from "next/link";

export default function FormProfissional({ profissional }) {
	const [alterar, setAlterar] = useState(false);
	const [comAcesso, setComAcesso] = useState(false);
	const [vincularUsuario, setVincularUsuario] = useState(false);
	const [usuarios, setUsuarios] = useState([]);
	const [usuarioIdSelecionado, setUsuarioIdSelecionado] = useState("");
	const router = useRouter();

	const nomeRef = useRef(null);
	const cpfRef = useRef(null);
	const telefoneRef = useRef(null);
	const especialidadeRef = useRef(null);
	const usuarioIdRef = useRef(null);
	const emailRef = useRef(null);
	const senhaRef = useRef(null);
	const perfilRef = useRef(null);
	console.log(profissional);
	useEffect(() => {
		buscarUsuarios();
		if (profissional) {
			if (nomeRef.current) nomeRef.current.value = profissional.pro_nome ?? "";
			if (cpfRef.current) cpfRef.current.value = formatarCPF(profissional.pro_cpf ?? "");
			if (telefoneRef.current)
				telefoneRef.current.value = formatarTelefone(profissional.pro_telefone ?? "");
			if (especialidadeRef.current)
				especialidadeRef.current.value = profissional.pro_especialidade ?? "";
			if (usuarioIdRef.current) usuarioIdRef.current.value = profissional.usu_id ?? "";
			setUsuarioIdSelecionado(profissional.usu_id ? String(profissional.usu_id) : "");
			setAlterar(true);
			setVincularUsuario(false);
		}
	}, [profissional]);

	async function buscarUsuarios() {
		try {
			const response = await apiClient.get("/usuario");
			if (Array.isArray(response)) {
				setUsuarios(response);
			}
		} catch (error) {
			console.log("Erro ao buscar Usuários", error);
		}
	}

	function obterDados() {
		const dados = {
			pro_nome: nomeRef.current?.value ? nomeRef.current.value.trim() : "",
			pro_cpf: cpfRef.current?.value ? cpfRef.current.value.replace(/\D/g, "") : "",
			pro_telefone: telefoneRef.current?.value ? telefoneRef.current.value.trim() : "",
			pro_especialidade: especialidadeRef.current?.value ? especialidadeRef.current.value.trim() : "",
			flag: comAcesso,
		};

		if (alterar) {
			const selectValor = usuarioIdRef.current?.value;
			if (selectValor) {
				dados.usu_id = Number(selectValor);
			} else if (profissional?.usu_id) {
				dados.usu_id = Number(profissional.usu_id);
			} else {
				dados.usu_id = null;
			}
		}

		if (comAcesso) {
			dados.usu_email = emailRef.current?.value ? emailRef.current.value.trim() : "";
			dados.usu_senha = senhaRef.current?.value ? senhaRef.current.value.trim() : "";
			dados.usu_perfil = perfilRef.current?.value || "";
		}

		return dados;
	}

	function formatarCPF(valor) {
		return valor
			.replace(/\D/g, "")
			.replace(/(\d{3})(\d)/, "$1.$2")
			.replace(/(\d{3})(\d)/, "$1.$2")
			.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
	}

	function mascaraCPF(event) {
		event.target.value = formatarCPF(event.target.value);
	}

	function formatarTelefone(valor) {
		return valor
			.replace(/\D/g, "")
			.replace(/(\d{2})(\d)/, "($1) $2")
			.replace(/(\d{4,5})(\d{4})$/, "$1-$2");
	}

	function mascaraTelefone(event) {
		event.target.value = formatarTelefone(event.target.value);
	}

	function validarDados(dados) {
		if (!dados.pro_nome || !dados.pro_cpf || !dados.pro_telefone || !dados.pro_especialidade) {
			toast.error("Preencha todos os campos do profissional.");
			return false;
		}

		if (
			comAcesso &&
			(!dados.usu_email ||
				!dados.usu_email.includes("@") ||
				!dados.usu_senha ||
				!dados.usu_perfil)
		) {
			toast.error("Preencha os dados de acesso e selecione o perfil.");
			return false;
		}

		return true;
	}

	async function cadastrarProfissional(event) {
		event.preventDefault();
		const dados = obterDados();
		if (!validarDados(dados)) return;

		try {
			const response = await apiClient.post("/profissional", dados);
			if (response) {
				toast.success(response.msg || "Profissional Cadastrado!");
				router.replace("/adm/profissionais");
			}
		} catch (error) {
			console.log("Erro ao Cadastrar", error);
		}
	}

	async function alterarProfissional(event) {
		event.preventDefault();
		const dados = { pro_id: Number(profissional.pro_id), ...obterDados() };
		if (alterar && !profissional?.usu_id && vincularUsuario && !usuarioIdRef.current?.value) {
			toast.error("Selecione um usuário para vincular ao profissional.");
			return;
		}
		if (!validarDados(dados)) return;

		try {
			const usuarioSelecionado = usuarioIdRef.current?.value
				? Number(usuarioIdRef.current.value)
				: null;
			const deveVincularUsuario =
				vincularUsuario ||
				(Boolean(profissional?.usu_id) &&
					usuarioSelecionado !== null &&
					Number(profissional.usu_id) !== usuarioSelecionado);

			const payload = {
				...dados,
				flag: deveVincularUsuario,
			};

			if (usuarioSelecionado !== null && deveVincularUsuario) {
				payload.usu_id = usuarioSelecionado;
			} else if (profissional?.usu_id) {
				payload.usu_id = Number(profissional.usu_id);
			} else {
				payload.usu_id = null;
			}

			const response = await apiClient.put("/profissional", payload);
			if (response) {
				toast.success(response.msg || "Profissional Atualizado!");
				router.replace("/adm/profissionais");
			}
		} catch (error) {
			console.log("Erro ao Alterar", error);
			toast.error("Erro inesperado ao tentar atualizar o profissional.");
		}
	}

	return (
		<div className="h-full w-full p-4 sm:p-6">
			<Toaster position="top-right" reverseOrder={false} />
			<div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#eadbd7] bg-white shadow-[0_10px_30px_rgba(81,71,67,0.07)]">
				<div className="flex flex-col gap-4 bg-[#fefae0] px-4 py-4 sm:flex-row sm:items-center sm:px-6">
					<Link
						href="/adm/profissionais"
						className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d8a6a1] text-[#514743] transition hover:bg-white/40 hover:text-[#b89555] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]"
					>
						<ArrowLeft size={20} />
					</Link>
					<div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<h1 className="mt-1 text-xl font-semibold text-[#514743]">
							{alterar ? "Alterar profissional" : "Cadastrar profissional"}
						</h1>
						<button
							type="submit"
							form="form-profissional"
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto"
						>
							{alterar ? (
								<>
									<PencilOff size={18} /> Alterar
								</>
							) : (
								<>
									<Save size={18} /> Cadastrar
								</>
							)}
						</button>
					</div>
				</div>

				<div className="flex flex-1 flex-col">
					<form
						id="form-profissional"
						className="flex flex-1 flex-col p-5 sm:p-8"
						onSubmit={alterar ? alterarProfissional : cadastrarProfissional}
					>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
							<div className="flex flex-col gap-2">
								<label className="text-sm font-semibold text-[#514743]">Nome</label>
								<input
									type="text"
									ref={nomeRef}
									placeholder="Nome completo"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
								/>
							</div>
							<div className="flex flex-col gap-2">
								<label className="text-sm font-semibold text-[#514743]">CPF</label>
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
							<div className="flex flex-col gap-2">
								<label className="text-sm font-semibold text-[#514743]">
									Especialidade
								</label>
								<input
									type="text"
									ref={especialidadeRef}
									placeholder="Ex: Fisioterapeuta"
									className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
								/>
							</div>
							{!alterar && (
								<div className="flex items-center gap-3 md:col-span-2 lg:col-span-3">
									<input
										id="profissional-com-acesso"
										type="checkbox"
										checked={comAcesso}
										onChange={(event) => setComAcesso(event.target.checked)}
										className="h-4 w-4 accent-[#b9827d]"
									/>
									<label
										htmlFor="profissional-com-acesso"
										className="text-sm font-semibold text-[#514743]"
									>
										Profissional com acesso ao sistema?
									</label>
								</div>
							)}
							{alterar && (
								<>
									{!profissional?.usu_id && (
										<div className="flex items-center gap-3 md:col-span-2 lg:col-span-3">
											<input
												id="profissional-vincular-usuario"
												type="checkbox"
												checked={vincularUsuario}
												onChange={(event) => setVincularUsuario(event.target.checked)}
												className="h-4 w-4 accent-[#b9827d]"
											/>
											<label
												htmlFor="profissional-vincular-usuario"
												className="text-sm font-semibold text-[#514743]"
											>
												Vincular usuário ao profissional
											</label>
										</div>
									)}
									{(profissional?.usu_id || vincularUsuario) && (
										<div className="flex flex-col gap-2">
											<label className="text-sm font-semibold text-[#514743]">
												Usuário Vinculado (Acesso)
											</label>
											<select
												ref={usuarioIdRef}
												value={usuarioIdSelecionado}
												onChange={(event) =>
													setUsuarioIdSelecionado(event.target.value)
												}
												className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
											>
												<option value="">Selecione uma conta...</option>
												{usuarios.map((usu) => (
													<option key={usu.usu_id} value={usu.usu_id}>
														{usu.usu_email}
													</option>
												))}
											</select>
										</div>
									)}
								</>
							)}
							{!alterar && comAcesso && (
								<>
									<div className="flex flex-col gap-2">
										<label
											htmlFor="profissional-email"
											className="text-sm font-semibold text-[#514743]"
										>
											E-mail de acesso
										</label>
										<input
											id="profissional-email"
											type="email"
											ref={emailRef}
											placeholder="Digite o e-mail"
											className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
										/>
									</div>
									<div className="flex flex-col gap-2">
										<label
											htmlFor="profissional-senha"
											className="text-sm font-semibold text-[#514743]"
										>
											Senha de acesso
										</label>
										<input
											id="profissional-senha"
											type="password"
											ref={senhaRef}
											placeholder="Digite a senha"
											className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
										/>
									</div>
									<div className="flex flex-col gap-2">
										<label
											htmlFor="profissional-perfil"
											className="text-sm font-semibold text-[#514743]"
										>
											Perfil de acesso
										</label>
										<select
											id="profissional-perfil"
											ref={perfilRef}
											defaultValue=""
											className="w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d]"
										>
											<option value="">Selecione o perfil...</option>
											<option value="ADM">Administrador</option>
											<option value="RECEPCAO">Recepção</option>
											<option value="PROFISSIONAL">Profissional</option>
										</select>
									</div>
								</>
							)}
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
