import { Router } from "express";
import * as ctrl from "../controllers/donneur.controller.js";

const router = Router();

router.route("/")
  .get(ctrl.list)
  .post(ctrl.create);

router.route("/:id")
  .get(ctrl.show)
  .put(ctrl.replace)
  .patch(ctrl.patch)
  .delete(ctrl.destroy);

export default router;
