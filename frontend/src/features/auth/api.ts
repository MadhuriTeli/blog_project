import { api } from "../../services/api";

export const registerAccount = (username: string, email: string, password: string) =>
  api("/users", { method: "POST", body: JSON.stringify({ username, email, password }) });

export const requestPasswordReset = (email: string) =>
  api<{ message: string }>("/users/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const resetPassword = (token: string, newPassword: string) =>
  api<{ message: string }>("/users/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, new_password: newPassword }),
  });
