async function requestJson(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        ok: false,
        offline: true,
        status: res.status,
        error: "Server API tidak mengembalikan JSON.",
      };
    }

    const data = await res.json();
    return { status: res.status, ...data };
  } catch (err) {
    return {
      ok: false,
      offline: true,
      error: err.message || "Gagal terhubung ke server API.",
    };
  }
}

export const api = {
  health: () => requestJson("/api/health"),
  bootstrap: () => requestJson("/api/bootstrap"),
  login: (payload) =>
    requestJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateUser: (id, payload) =>
    requestJson(`/api/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  addIbu: (payload) =>
    requestJson("/api/ibu", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateIbu: (id, payload) =>
    requestJson(`/api/ibu/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  addToddler: (payload) =>
    requestJson("/api/toddlers", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateToddler: (id, payload) =>
    requestJson(`/api/toddlers/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  addSchedule: (payload) =>
    requestJson("/api/schedules", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateSchedule: (id, payload) =>
    requestJson(`/api/schedules/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteSchedule: (id) =>
    requestJson(`/api/schedules/${id}`, {
      method: "DELETE",
    }),
  saveGrowth: (payload) =>
    requestJson("/api/growth", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  addImmunization: (payload) =>
    requestJson("/api/immunizations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteImmunization: (id) =>
    requestJson(`/api/immunizations/${id}`, {
      method: "DELETE",
    }),
  saveChecklist: (payload) =>
    requestJson("/api/checklist", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
