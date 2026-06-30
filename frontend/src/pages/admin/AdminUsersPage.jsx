import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../services/api.js';
import { PageSpinner } from '../../components/Spinner.jsx';
import Spinner from '../../components/Spinner.jsx';
import Pagination from '../../components/Pagination.jsx';
import toast from 'react-hot-toast';
import { FiUsers, FiTrash2, FiShield, FiChevronDown } from 'react-icons/fi';

const AdminUsersPage = () => {
  const { user: currentUser } = useSelector((state) => state.auth);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState(null);

  const fetchUsers = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: { page: p, limit: 10 } });
      setUsers(data.data.users);
      setPage(data.data.page);
      setPages(data.data.pages);
      setTotal(data.data.total);
    } catch {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser._id) { toast.error("Can't change your own role"); return; }
    setUpdating(userId);
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('User role updated');
    } catch {
      toast.error('Failed to update role');
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleActive = async (userId, isActive) => {
    if (userId === currentUser._id) { toast.error("Can't deactivate yourself"); return; }
    setUpdating(userId);
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !isActive });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: !isActive } : u));
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update user');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (userId, name) => {
    if (userId === currentUser._id) { toast.error("Can't delete yourself"); return; }
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(prev => prev.filter(u => u._id !== userId));
      setTotal(prev => prev - 1);
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading && users.length === 0) return <div className="pt-20"><PageSpinner /></div>;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-1">{total} registered users</p>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 border-b border-slate-800">
                <tr className="text-slate-400 text-xs">
                  <th className="text-left px-5 py-4">User</th>
                  <th className="text-left px-3 py-4">Email</th>
                  <th className="text-left px-3 py-4">Role</th>
                  <th className="text-left px-3 py-4">Status</th>
                  <th className="text-left px-3 py-4">Joined</th>
                  <th className="text-left px-3 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map(user => (
                  <tr key={user._id} className={`hover:bg-slate-800/40 transition-colors ${!user.isActive ? 'opacity-60' : ''}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 ${user.role === 'admin' ? 'bg-yellow-700' : 'bg-primary-700'}`}>
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-white font-medium flex items-center gap-1.5">
                            {user.name}
                            {user._id === currentUser._id && <span className="badge bg-primary-950 text-primary-400 text-xs">You</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-slate-400">{user.email}</td>
                    <td className="px-3 py-4">
                      <div className="relative inline-block">
                        <select
                          value={user.role}
                          onChange={e => handleRoleChange(user._id, e.target.value)}
                          disabled={updating === user._id || user._id === currentUser._id}
                          className={`text-xs rounded-lg px-3 py-1.5 border appearance-none pr-7 focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                            user.role === 'admin' ? 'bg-yellow-950 border-yellow-800 text-yellow-400' : 'bg-slate-800 border-slate-700 text-slate-300'
                          }`}
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                        {updating === user._id ? (
                          <Spinner size="sm" />
                        ) : (
                          <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs" />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <button
                        onClick={() => handleToggleActive(user._id, user.isActive)}
                        disabled={user._id === currentUser._id}
                        className={`badge border text-xs cursor-pointer hover:opacity-80 transition-opacity disabled:cursor-not-allowed ${
                          user.isActive ? 'bg-green-950 text-green-400 border-green-800' : 'bg-red-950 text-red-400 border-red-800'
                        }`}
                      >
                        {user.isActive ? '● Active' : '● Inactive'}
                      </button>
                    </td>
                    <td className="px-3 py-4 text-slate-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-4">
                      <button
                        onClick={() => handleDelete(user._id, user.name)}
                        disabled={user._id === currentUser._id || user.role === 'admin'}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-950 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {users.length === 0 && (
            <div className="flex flex-col items-center py-16">
              <FiUsers className="text-5xl text-slate-600 mb-3" />
              <p className="text-slate-400">No users found</p>
            </div>
          )}
        </div>

        <Pagination page={page} pages={pages} onPageChange={fetchUsers} />
      </div>
    </div>
  );
};

export default AdminUsersPage;
