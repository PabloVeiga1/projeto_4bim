import { Router } from "express";
import RecuperarSenhaController from "../controllers/RecuperarSenhaController.js";
const router = Router();

router.put("/", RecuperarSenhaController.alterarSenha);

export default router;
