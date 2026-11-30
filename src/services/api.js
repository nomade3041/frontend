// In development the API runs on its own local port. In production, use the
// same-origin API by default; VITE_API_URL can point to a separately hosted API.
const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:3001/api" : "/api")
).replace(/\/$/, "");

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API. Confira se o servidor está ativo e se VITE_API_URL está configurada corretamente."
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Erro ao acessar o servidor.");
  }

  return data;
}

export const api = {
  getTasks: () => request("/tasks"),

  createTask: (title) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify({ title })
    }),

  updateTask: (id, data) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify({ action: "update", id, ...data })
    }),

  deleteTask: (id) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify({ action: "delete", id })
    })
};
