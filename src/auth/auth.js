export function getToken() {
  return localStorage.getItem("token");
}

export function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export function isAdmin() {
  const user = getUser();
  return user?.role === "admin";
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
