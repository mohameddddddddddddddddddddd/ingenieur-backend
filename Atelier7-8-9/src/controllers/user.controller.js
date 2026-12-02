import * as userService from "../services/user.service.js";

export async function list(req, res) {
  res.json(await userService.listUsers());
}

export async function show(req, res) {
  res.json(await userService.getUser(req.params.id));
}

export async function update(req, res) {
  res.json(await userService.updateUser(req.params.id, req.body));
}

export async function destroy(req, res) {
  await userService.deleteUser(req.params.id, req.user.id);
  res.status(204).end();
}
