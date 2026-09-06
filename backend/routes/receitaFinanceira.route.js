import ReceitaFinanceiraController from "../controller/receitaFinanceira.controller.js";
import express from "express";

const ctrl = new ReceitaFinanceiraController();
const router = express.Router();

router.post("/", (req, res) => ctrl.cadastrar(req, res));
router.get("/", (req, res) => ctrl.consultar(req, res));
router.get("/atendimento/:idAtendimento", (req, res) => ctrl.consultarPorAtendimento(req, res));
router.get("/:id", (req, res) => ctrl.consultarPorId(req, res));
router.put("/", (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", (req, res) => ctrl.deletar(req, res));

export default router;
