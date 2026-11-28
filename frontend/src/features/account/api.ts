import { api } from "../../services/api";

export const uploadProfilePicture = (userId: number, file: File) => {
  const body = new FormData();
  body.append("file", file);
  return api(`/users/${userId}/picture`, { method: "PATCH", body });
};

export const deleteProfilePicture = (userId: number) =>
  api(`/users/${userId}/picture`, { method: "DELETE" });

export const updateProfile = (userId: number, username: string, email: string) =>
  api(`/users/${userId}`, { method: "PATCH", body: JSON.stringify({ username, email }) });

export const changePassword = (currentPassword: string, newPassword: string) =>
  api("/users/me/password", {
    method: "PATCH",
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });

export const deleteAccount = (userId: number) =>
  api<void>(`/users/${userId}`, { method: "DELETE" });
