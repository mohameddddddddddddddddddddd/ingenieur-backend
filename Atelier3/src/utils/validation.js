export function missingFields(body, required) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return required;
  }
  return required.filter((field) => {
    const value = body[field];
    return value === undefined || value === null || String(value).trim() === "";
  });
}

export function pick(body = {}, allowed) {
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => allowed.includes(key)),
  );
}
