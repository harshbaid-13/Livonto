"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Select,
  MenuItem,
} from "@mui/material";
import {apiService} from "auth/services/apiService";
import { toast } from "react-hot-toast";
import { user_role } from "ui/lib/enums";
import { Trash2 } from "lucide-react";
import { Loader } from "./Loader";

function Users({ role, id }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [newUser, setNewUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "",
    name: "",
    phone: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      if (role === user_role.ADMIN) {
        const { data, error } = await apiService({
          url: `/profile/all?roles=${user_role.EMPLOYEE}&roles=${user_role.MANAGER}&roles=${user_role.PROPERTY_OWNER}&roles=${user_role.ADMIN}`,
          method: "GET",
        });
        if (error) throw error;
        setUsers(data?.data || []);
      } else if (role === user_role.MANAGER) {
        const { data, error } = await apiService({
          url: `/profile/all?roles=${user_role.EMPLOYEE}`,
          method: "GET",
        });
        if (error) throw error;
        setUsers(data?.data || []);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };
  const handleDeleteUser = async (id) => {
    try {
      const { data, error } = await apiService({
        url: `/auth/admin/delete-account/${id}`,
        method: "DELETE",
      });
      if (error) throw error;
      if (data.status == "error") {
        toast.error(data.message);
      } else {
        toast.success("User deleted successfully");
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    }
  };
  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const { data, error } = await apiService({
        url: "/auth/admin/create-account",
        method: "POST",
        data: newUser,
      });
      if (error) throw error;

      toast.success("User added successfully");
      setIsDialogOpen(false);
      fetchUsers();
      setNewUser({
        username: "",
        email: "",
        password: "",
        role: "",
        name: "",
        phone: "",
      });
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error("Failed to add user");
    }
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    await handleDeleteUser(userToDelete.id);
    setDeleteConfirmOpen(false);
    setUserToDelete(null);
    fetchUsers();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 flex items-center justify-center">
        <Loader/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-accent-foreground">Users</h1>
          <button
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-900"
            onClick={() => setIsDialogOpen(true)}
          >
            Add New User
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone Number</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    No users
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  user.id !== id && (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name || "N/A"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.username || "N/A"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email || "N/A"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.phone || "N/A"}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.role === user_role.ADMIN
                            ? "bg-purple-100 text-purple-800"
                            : user.role === user_role.MANAGER
                              ? "bg-blue-100 text-blue-800"
                              : user.role === user_role.PROPERTY_OWNER
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(user.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "2-digit",
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <button
                          onClick={() => handleDeleteClick(user)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  )
                ))
              )}
            </tbody>
          </table>
        </div>

        <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <div className="space-y-4">
              <p className="text-gray-600">Are you sure you want to delete this user?</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)}>
          <DialogTitle>Add New User</DialogTitle>
          <DialogContent>
            <form onSubmit={handleAddUser} className="space-y-4 p-4">
              <TextField
                label="Username"
                fullWidth
                margin="normal"
                value={newUser.username}
                onChange={(e) =>
                  setNewUser({ ...newUser, username: e.target.value })
                }
                required
              />
              <TextField
                label="Name"
                fullWidth
                margin="normal"
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
                required
              />
              <TextField
                label="Email"
                type="email"
                fullWidth
                margin="normal"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                required
              />
              <TextField
                label="Phone Number"
                fullWidth
                margin="normal"
                value={newUser.phone}
                onChange={(e) =>
                  setNewUser({ ...newUser, phone: e.target.value })
                }
                required
              />
              <TextField
                label="Password"
                type="password"
                fullWidth
                margin="normal"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                required
              />
              <Select
                fullWidth
                value={newUser.role}
                onChange={(e) =>
                  setNewUser({ ...newUser, role: e.target.value })
                }
                margin="normal"
              >
                {role === user_role.ADMIN && (
                  <MenuItem value={user_role.ADMIN}>Admin</MenuItem>
                )}
                {role === user_role.ADMIN && (
                  <MenuItem value={user_role.MANAGER}>Manager</MenuItem>
                )}
                <MenuItem value={user_role.EMPLOYEE}>Employee</MenuItem>
                {role === user_role.ADMIN && (
                  <MenuItem value={user_role.PROPERTY_OWNER}>
                    Property Owner
                  </MenuItem>
                )}
              </Select>
              <button
                type="submit"
                variant="contained"
                className="w-full px-6 py-2 rounded-md text-white bg-[#5F259F] hover:bg-[#4a1d7a] font-medium transition-all duration-300 hover:shadow-lg hover:shadow-[#5F259F]/30"
              >
                Add User
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export { Users };
