import express from "express";
import ServicoController from "../controller/servico.controller.js";

const router = express.Router();

const ctrl = new ServicoController();

router.post("/", (req, res) => {
	ctrl.cadastrar(req, res);
});

router.get("/", (req, res) => {
	ctrl.consultar(req, res);
});

router.get("/:id", (req, res) => {
	ctrl.consultarPorId(req, res);
});

router.put("/", (req, res) => {
	ctrl.atualizar(req, res);
});

router.delete("/:id", (req, res) => {
   ctrl.deletar(req, res);
})

export default router;