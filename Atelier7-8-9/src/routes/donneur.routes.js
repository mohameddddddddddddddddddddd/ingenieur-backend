import { Router } from "express";
import * as ctrl from "../controllers/donneur.controller.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { idParamSchema } from "../validators/common.js";
import {
  donneurSchema,
  donneurPatchSchema,
  donneurQuerySchema,
} from "../validators/donneur.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");
const canEdit = authorize("ADMIN", "AGENT_CENTRE");

router.use(authenticate);

router.route("/")
  .get(validate(donneurQuerySchema, "query"), ctrl.list)
  .post(canEdit, validate(donneurSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(canEdit, withId, validate(donneurSchema), ctrl.replace)
  .patch(canEdit, withId, validate(donneurPatchSchema), ctrl.patch)
  .delete(authorize("ADMIN"), withId, ctrl.destroy);

router.get("/:id/dons", withId, ctrl.dons);

export default router;
