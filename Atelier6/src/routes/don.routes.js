import { Router } from "express";
import * as ctrl from "../controllers/don.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/common.js";
import { donSchema, donPatchSchema, donQuerySchema } from "../validators/don.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");

router.route("/")
  .get(validate(donQuerySchema, "query"), ctrl.list)
  .post(validate(donSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(withId, validate(donSchema), ctrl.update)
  .patch(withId, validate(donPatchSchema), ctrl.update)
  .delete(withId, ctrl.destroy);

export default router;
