import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  async function loadUsers() {
    try {
      setUsers((await api.get("/admin/users")).data.data);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setUsers([]);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function changeStatus(user) {
    try {
      await api.put("/admin/users/" + user._id + "/status", { status: user.status === "active" ? "suspended" : "active" });
      toast.success("User updated");
      loadUsers();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (users === null) return <p>Loading...</p>;

  const text = search.toLowerCase();
  const shown = users
    .filter((u) => !role || u.role === role)
    .filter((u) => !text || (u.name + " " + u.mobile).toLowerCase().includes(text));

  return (
    <div>
      <h1>Users</h1>
      <div className="row" style={{ marginBottom: 12 }}>
        <input className="inline-input" placeholder="Search name or mobile" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="inline-input" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="stylist">Stylists</option>
          <option value="owner">Salon owners</option>
          <option value="admin">Admins</option>
        </select>
        <span className="grey small">{shown.length} users</span>
      </div>
      <div className="table-box">
        <table>
          <thead>
            <tr><th>Name</th><th>Mobile</th><th>Role</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.mobile}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
                <td>
                  {user.role !== "admin" && (
                    <button className="btn-light btn-small" onClick={() => changeStatus(user)}>
                      {user.status === "active" ? "Suspend" : "Activate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;
