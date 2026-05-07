const BASE_URL = "http://localhost:8080/api";

// GET USERS
export const getUsersApi = async () => {
  const res = await fetch(`${BASE_URL}/users`);
  return res.json();
};

// DELETE USER
export const deleteUserApi = async (id: string) => {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "DELETE",
  });

  return res.json();
};

// UPDATE USER
export const updateUserApi = async (
  id: string,
  data: any
) => {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  return res.json();
};