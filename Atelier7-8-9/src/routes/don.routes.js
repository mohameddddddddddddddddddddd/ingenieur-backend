import { Router } from "express";
import * as ctrl from "../controllers/don.controller.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { idParamSchema } from "../validators/common.js";
import { donSchema, donPatchSchema, donQuerySchema } from "../validators/don.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");
const stockManagers = authorize("ADMIN", "RESPONSABLE_STOCK");

router.use(authenticate);

router.route("/")
  .get(validate(donQuerySchema, "query"), ctrl.list)
  .post(authorize("ADMIN", "AGENT_CENTRE"), validate(donSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(stockManagers, withId, validate(donSchema), ctrl.update)
  .patch(stockManagers, withId, validate(donPatchSchema), ctrl.update)
  .delete(stockManagers, withId, ctrl.destroy);

export default router;
