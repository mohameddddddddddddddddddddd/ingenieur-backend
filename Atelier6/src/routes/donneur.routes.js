import { Router } from "express";
import * as ctrl from "../controllers/donneur.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/common.js";
import {
  donneurSchema,
  donneurPatchSchema,
  donneurQuerySchema,
} from "../validators/donneur.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");

router.route("/")
  .get(validate(donneurQuerySchema, "query"), ctrl.list)
  .post(validate(donneurSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(withId, validate(donneurSchema), ctrl.replace)
  .patch(withId, validate(donneurPatchSchema), ctrl.patch)
  .delete(withId, ctrl.destroy);

router.get("/:id/dons", withId, ctrl.dons);

export default router;
