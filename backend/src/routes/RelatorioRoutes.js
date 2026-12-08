import { Router } from "express";
import RelatorioController from "../controllers/RelatorioController.js";

const router = Router();

router.get("/participantes", RelatorioController.listarPorParticipante);
router.get("/atividades", RelatorioController.listarPorAtividade);
router.get("/eventos", RelatorioController.listarPorEvento);
router.get("/resumo", RelatorioController.resumoDashboard);

export default router;
