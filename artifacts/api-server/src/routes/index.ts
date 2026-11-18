import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { createContactRouter } from "./contact";
import { databaseStore } from "./contact-store";

const router: IRouter = Router();

router.use(healthRouter);
router.use(createContactRouter(databaseStore));

export default router;
