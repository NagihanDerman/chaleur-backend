import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// GET /api/

router.get("/", (_req, res) => {

  res.status(200).json({

    message: "Server running"

  });

});

// GET /api/status

router.get("/status", (_req, res) => {

  res.status(200).json({

    status: "OK"

  });

});

// GET /api/healthz

router.get("/healthz", (_req, res) => {

  const data = HealthCheckResponse.parse({ status: "ok" });

  res.status(200).json(data);

});




export default router;
