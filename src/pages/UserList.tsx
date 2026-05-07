import { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";

type User = {
  _id: string;
  name: string;
  email: string;
  password?: string;
  status?: string;
};

const UserList = () => {
  const [users, setUsers] = useState<User[]>([]);
  const token = localStorage.getItem("token");

  // ✅ Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      const res = await fetch("/api/v1/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      setUsers(data);
    };

    fetchUsers();
  }, []);

  // ✅ DELETE
  const handleDelete = async (id: string) => {
    await fetch(`/api/v1/users/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setUsers(users.filter((u) => u._id !== id));
  };

  // ✅ EDIT
const handleEdit = async (user: User) => {
  const name = prompt("Enter name", user.name);
  const email = prompt("Enter email", user.email);

  if (!name || !email) return;

  const res = await fetch(`/api/v1/users/${user._id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, email }),
  });

  const updatedUser = await res.json();

  setUsers(users.map((u) => (u._id === user._id ? updatedUser : u)));
};

  return (
    <div>
      <h2>User List</h2>

{users.map((user) => (
  <div key={user._id}>
    {user.name} ({user.email})

    <FaEdit
      style={{ cursor: "pointer", marginLeft: "10px" }}
      onClick={() => handleEdit(user)}
    />

    <FaTrash
      style={{ cursor: "pointer", marginLeft: "10px", color: "red" }}
      onClick={() => handleDelete(user._id)}
    />
  </div>
))}
    </div>
  );
};

export default UserList; 