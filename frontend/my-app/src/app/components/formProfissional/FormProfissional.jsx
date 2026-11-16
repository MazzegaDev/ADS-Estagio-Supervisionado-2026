"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiClient } from "../../../../utils/apiClient";
import { toast, Toaster } from "react-hot-toast";
import { ArrowLeft, PencilOff, Save } from "lucide-react";
import Link from "next/link";
import {
	formatarCPF,
	formatarTelefone,
	obterDigitos,
	validarCPF,
	validarEmail,
	validarTelefone,
} from "../../../../utils/cadastroValidation.mjs";
import styles from "../cadastroForm.module.css";

export default function FormProfissional({ profissional }) {
	const [alterar, setAlterar] = useState(false);
	const [erros, setErros] = useState({});
	const [salvando, setSalvando] = useState(false);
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
			pro_cpf: cpfRef.current?.value ? obterDigitos(cpfRef.current.value) : "",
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

	function mascaraCPF(event) {
		event.target.value = formatarCPF(event.target.value);
	}

	function mascaraTelefone(event) {
		event.target.value = formatarTelefone(event.target.value);
	}

	function validarDados(dados) {
		const novosErros = {};
		if (!dados.pro_nome) novosErros.pro_nome = "Informe o nome completo.";
		if (!dados.pro_cpf) {
			novosErros.pro_cpf = "Informe o CPF.";
		} else if (!validarCPF(dados.pro_cpf)) {
			novosErros.pro_cpf = "Informe um CPF válido.";
		}
		if (!dados.pro_telefone || !validarTelefone(dados.pro_telefone)) {
			novosErros.pro_telefone = "Informe um telefone com 10 ou 11 dígitos.";
		}
		if (!dados.pro_especialidade) {
			novosErros.pro_especialidade = "Informe a especialidade.";
		}

		if (comAcesso) {
			if (!dados.usu_email) {
				novosErros.usu_email = "Informe o e-mail de acesso.";
			} else if (!validarEmail(dados.usu_email)) {
				novosErros.usu_email = "Informe um e-mail válido.";
			}
			if (!dados.usu_senha) novosErros.usu_senha = "Informe a senha de acesso.";
			if (!dados.usu_perfil) novosErros.usu_perfil = "Selecione o perfil de acesso.";
		}

		if (alterar && !profissional?.usu_id && vincularUsuario && !usuarioIdRef.current?.value) {
			novosErros.usu_id = "Selecione um usuário para vincular ao profissional.";
		}

		setErros(novosErros);
		const camposEmOrdem = [
			["pro_nome", nomeRef],
			["pro_cpf", cpfRef],
			["pro_telefone", telefoneRef],
			["pro_especialidade", especialidadeRef],
			["usu_email", emailRef],
			["usu_senha", senhaRef],
			["usu_perfil", perfilRef],
			["usu_id", usuarioIdRef],
		];
		const primeiroCampoComErro = camposEmOrdem.find(([campo]) => novosErros[campo]);
		if (primeiroCampoComErro) {
			primeiroCampoComErro[1].current?.focus();
			return false;
		}
		return true;
	}

	function validarCampo(campo) {
		const dados = obterDados();
		let mensagem = "";
		if (campo === "pro_nome" && !dados.pro_nome) {
			mensagem = "Informe o nome completo.";
		} else if (campo === "pro_cpf") {
			if (!dados.pro_cpf) mensagem = "Informe o CPF.";
			else if (!validarCPF(dados.pro_cpf)) mensagem = "Informe um CPF válido.";
		} else if (campo === "pro_telefone" && (!dados.pro_telefone || !validarTelefone(dados.pro_telefone))) {
			mensagem = "Informe um telefone com 10 ou 11 dígitos.";
		} else if (campo === "pro_especialidade" && !dados.pro_especialidade) {
			mensagem = "Informe a especialidade.";
		} else if (campo === "usu_email" && comAcesso) {
			if (!dados.usu_email) mensagem = "Informe o e-mail de acesso.";
			else if (!validarEmail(dados.usu_email)) mensagem = "Informe um e-mail válido.";
		} else if (campo === "usu_senha" && comAcesso && !dados.usu_senha) {
			mensagem = "Informe a senha de acesso.";
		} else if (campo === "usu_perfil" && comAcesso && !dados.usu_perfil) {
			mensagem = "Selecione o perfil de acesso.";
		}
		setErros((atuais) => ({ ...atuais, [campo]: mensagem }));
	}

	async function cadastrarProfissional(event) {
		event.preventDefault();
		if (salvando) return;
		const dados = obterDados();
		if (!validarDados(dados)) return;

		setSalvando(true);
		try {
			const response = await apiClient.post("/profissional", dados);
			if (response) {
				toast.success(response.msg || "Profissional Cadastrado!");
				router.replace("/adm/profissionais");
			}
		} catch (error) {
			console.log("Erro ao Cadastrar", error);
			toast.error(error.message || "Não foi possível cadastrar o profissional.");
		} finally {
			setSalvando(false);
		}
	}

	async function alterarProfissional(event) {
		event.preventDefault();
		if (salvando) return;
		const dados = { pro_id: Number(profissional.pro_id), ...obterDados() };
		if (!validarDados(dados)) return;

		setSalvando(true);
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
			toast.error(error.message || "Não foi possível atualizar o profissional.");
		} finally {
			setSalvando(false);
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
							disabled={salvando}
							className={`flex w-full items-center justify-center gap-2 rounded-lg bg-[#b9827d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#a66f6b] focus:outline-none focus:ring-2 focus:ring-[#d8a6a1] sm:w-auto ${salvando ? styles.disabledButton : ""}`}
						>
							{salvando ? "Salvando..." : alterar ? (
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
						noValidate
						className="flex flex-1 flex-col p-5 sm:p-8"
						onSubmit={alterar ? alterarProfissional : cadastrarProfissional}
					>
						<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
							<div className="flex flex-col gap-2">
								<label htmlFor="profissional-nome" className="text-sm font-semibold text-[#514743]">Nome</label>
								<input
									id="profissional-nome"
									type="text"
									ref={nomeRef}
									onBlur={() => validarCampo("pro_nome")}
									aria-invalid={Boolean(erros.pro_nome)}
									aria-describedby={erros.pro_nome ? "profissional-nome-erro" : undefined}
									placeholder="Nome completo"
									className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.pro_nome ? styles.invalidField : ""}`}
								/>
								{erros.pro_nome && <span id="profissional-nome-erro" className={styles.fieldError}>{erros.pro_nome}</span>}
							</div>
							<div className="flex flex-col gap-2">
								<label htmlFor="profissional-cpf" className="text-sm font-semibold text-[#514743]">CPF</label>
								<input
									id="profissional-cpf"
									type="text"
									ref={cpfRef}
									onChange={mascaraCPF}
									onBlur={() => validarCampo("pro_cpf")}
									inputMode="numeric"
									placeholder="000.000.000-00"
									maxLength={14}
									aria-invalid={Boolean(erros.pro_cpf)}
									aria-describedby={erros.pro_cpf ? "profissional-cpf-erro" : undefined}
									className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.pro_cpf ? styles.invalidField : ""}`}
								/>
								{erros.pro_cpf && <span id="profissional-cpf-erro" className={styles.fieldError}>{erros.pro_cpf}</span>}
							</div>
							<div className="flex flex-col gap-2">
								<label htmlFor="profissional-telefone" className="text-sm font-semibold text-[#514743]">Telefone</label>
								<input
									id="profissional-telefone"
									type="tel"
									ref={telefoneRef}
									onChange={mascaraTelefone}
									onBlur={() => validarCampo("pro_telefone")}
									inputMode="numeric"
									placeholder="(18) 99999-9999"
									maxLength={15}
									aria-invalid={Boolean(erros.pro_telefone)}
									aria-describedby={erros.pro_telefone ? "profissional-telefone-erro" : undefined}
									className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${styles.numericInput} ${erros.pro_telefone ? styles.invalidField : ""}`}
								/>
								{erros.pro_telefone && <span id="profissional-telefone-erro" className={styles.fieldError}>{erros.pro_telefone}</span>}
							</div>
							<div className="flex flex-col gap-2">
								<label htmlFor="profissional-especialidade" className="text-sm font-semibold text-[#514743]">
									Especialidade
								</label>
								<input
									id="profissional-especialidade"
									type="text"
									ref={especialidadeRef}
									onBlur={() => validarCampo("pro_especialidade")}
									placeholder="Ex: Fisioterapeuta"
									aria-invalid={Boolean(erros.pro_especialidade)}
									aria-describedby={erros.pro_especialidade ? "profissional-especialidade-erro" : undefined}
									className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.pro_especialidade ? styles.invalidField : ""}`}
								/>
								{erros.pro_especialidade && <span id="profissional-especialidade-erro" className={styles.fieldError}>{erros.pro_especialidade}</span>}
							</div>
							{!alterar && (
								<div className="flex items-center gap-3 md:col-span-2 lg:col-span-3">
									<input
										id="profissional-com-acesso"
										type="checkbox"
										checked={comAcesso}
										onChange={(event) => {
											setComAcesso(event.target.checked);
											setErros((atuais) => ({
												...atuais,
												usu_email: "",
												usu_senha: "",
												usu_perfil: "",
											}));
										}}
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
											<label htmlFor="profissional-usuario" className="text-sm font-semibold text-[#514743]">
												Usuário Vinculado (Acesso)
											</label>
											<select
												ref={usuarioIdRef}
												id="profissional-usuario"
												value={usuarioIdSelecionado}
												onChange={(event) =>
													setUsuarioIdSelecionado(event.target.value)
												}
												onBlur={() => {
													if (vincularUsuario && !usuarioIdRef.current?.value) {
														setErros((atuais) => ({
															...atuais,
															usu_id: "Selecione um usuário para vincular ao profissional.",
														}));
													} else {
														setErros((atuais) => ({ ...atuais, usu_id: "" }));
													}
												}}
												aria-invalid={Boolean(erros.usu_id)}
												aria-describedby={erros.usu_id ? "profissional-usuario-erro" : undefined}
												className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.usu_id ? styles.invalidField : ""}`}
											>
												<option value="">Selecione uma conta...</option>
												{usuarios.map((usu) => (
													<option key={usu.usu_id} value={usu.usu_id}>
														{usu.usu_email}
													</option>
												))}
											</select>
											{erros.usu_id && <span id="profissional-usuario-erro" className={styles.fieldError}>{erros.usu_id}</span>}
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
											onBlur={() => validarCampo("usu_email")}
											placeholder="Digite o e-mail"
											aria-invalid={Boolean(erros.usu_email)}
											aria-describedby={erros.usu_email ? "profissional-email-erro" : undefined}
											className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.usu_email ? styles.invalidField : ""}`}
										/>
										{erros.usu_email && <span id="profissional-email-erro" className={styles.fieldError}>{erros.usu_email}</span>}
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
											onBlur={() => validarCampo("usu_senha")}
											placeholder="Digite a senha"
											aria-invalid={Boolean(erros.usu_senha)}
											aria-describedby={erros.usu_senha ? "profissional-senha-erro" : undefined}
											className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.usu_senha ? styles.invalidField : ""}`}
										/>
										{erros.usu_senha && <span id="profissional-senha-erro" className={styles.fieldError}>{erros.usu_senha}</span>}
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
											onBlur={() => validarCampo("usu_perfil")}
											aria-invalid={Boolean(erros.usu_perfil)}
											aria-describedby={erros.usu_perfil ? "profissional-perfil-erro" : undefined}
											className={`w-full rounded-lg border border-[#eadbd7] bg-[#fcf0ee] px-4 py-3 text-sm text-[#514743] outline-none focus:border-[#b9827d] ${erros.usu_perfil ? styles.invalidField : ""}`}
										>
											<option value="">Selecione o perfil...</option>
											<option value="ADM">Administrador</option>
											<option value="RECEPCAO">Recepção</option>
											<option value="PROFISSIONAL">Profissional</option>
										</select>
										{erros.usu_perfil && <span id="profissional-perfil-erro" className={styles.fieldError}>{erros.usu_perfil}</span>}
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
