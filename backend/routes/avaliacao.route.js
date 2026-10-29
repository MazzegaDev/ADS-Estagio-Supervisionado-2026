import AvaliacaoController from "../controller/avaliacao.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new AvaliacaoController();
const router = express.Router();

router.post("/", auth.validarToken, (req, res) => ctrl.cadastrar(req, res));
router.get("/", auth.validarToken, (req, res) => ctrl.consultar(req, res));
router.get("/:id/atendimentos", auth.validarToken, (req, res) => ctrl.consultarAtendimentosVinculados(req, res));
router.get("/:id", auth.validarToken, (req, res) => ctrl.consultarPorId(req, res));
// Nova rota para facilitar consultas no frontend a partir do agendamento
router.get("/agendamento/:id_agendamento", auth.validarToken, (req, res) => ctrl.consultarPorAgendamentoId(req, res));
// Nova rota para facilitar consultas no frontend a partir do paciente
router.get("/paciente/:id_paciente", auth.validarToken, (req, res) => ctrl.consultarPorPacienteId(req, res));
router.put("/", auth.validarToken, (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", auth.validarToken, (req, res) => ctrl.deletar(req, res));

export default router;