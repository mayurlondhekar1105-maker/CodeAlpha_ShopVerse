import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, fetchProfile } from '../store/slices/authSlice.js';
import { fetchMyOrders } from '../store/slices/orderSlice.js';
import { Link } from 'react-router-dom';
import Spinner from '../components/Spinner.jsx';
import {
  FiUser, FiMail, FiPhone, FiMapPin, FiPackage,
  FiEdit2, FiSave, FiX, FiChevronRight
} from 'react-icons/fi';

const STATUS_COLORS = {
  Pending: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  Processing: 'bg-blue-950 text-blue-400 border-blue-800',
  Shipped: 'bg-purple-950 text-purple-400 border-purple-800',
  Delivered: 'bg-green-950 text-green-400 border-green-800',
  Cancelled: 'bg-red-950 text-red-400 border-red-800',
};

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const { orders, loading: ordersLoading } = useSelector((state) => state.orders);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '',
    address: { street: '', city: '', state: '', zipCode: '', country: '' },
    password: '', confirmPassword: '',
  });
  const [passError, setPassError] = useState('');

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchMyOrders({ limit: 5 }));
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: {
          street: user.address?.street || '',
          city: user.address?.city || '',
          state: user.address?.state || '',
          zipCode: user.address?.zipCode || '',
          country: user.address?.country || '',
        },
        password: '',
        confirmPassword: '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('addr_')) {
      const field = name.replace('addr_', '');
      setForm(prev => ({ ...prev, address: { ...prev.address, [field]: value } }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
    setPassError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      setPassError('Passwords do not match');
      return;
    }
    const payload = {
      name: form.name, email: form.email, phone: form.phone, address: form.address,
    };
    if (form.password) payload.password = form.password;
    const result = await dispatch(updateProfile(payload));
    if (!result.error) setEditing(false);
  };

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-white mb-8">My Profile</h1>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-3">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-primary-700 rounded-2xl flex items-center justify-center text-2xl font-black text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-lg">{user?.name}</h2>
                    <span className={`badge text-xs ${user?.role === 'admin' ? 'bg-yellow-950 text-yellow-400' : 'bg-primary-950 text-primary-400'}`}>
                      {user?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                    </span>
                  </div>
                </div>
                {!editing && (
                  <button onClick={() => setEditing(true)} className="btn-secondary text-sm py-2 px-4">
                    <FiEdit2 /> Edit
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="label">Full Name</label>
                    <div className="relative">
                      <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input name="name" value={form.name} onChange={handleChange} className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <div className="relative">
                      <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input name="email" value={form.email} onChange={handleChange} type="email" className="input pl-10" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <div className="relative">
                      <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input name="phone" value={form.phone} onChange={handleChange} className="input pl-10" placeholder="+1 (555) 000-0000" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800">
                    <p className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                      <FiMapPin className="text-primary-400" /> Address
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <input name="addr_street" value={form.address.street} onChange={handleChange} placeholder="Street" className="input text-sm" />
                      </div>
                      <input name="addr_city" value={form.address.city} onChange={handleChange} placeholder="City" className="input text-sm" />
                      <input name="addr_state" value={form.address.state} onChange={handleChange} placeholder="State" className="input text-sm" />
                      <input name="addr_zipCode" value={form.address.zipCode} onChange={handleChange} placeholder="ZIP" className="input text-sm" />
                      <input name="addr_country" value={form.address.country} onChange={handleChange} placeholder="Country" className="input text-sm" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800">
                    <p className="text-sm font-semibold text-white mb-3">Change Password (optional)</p>
                    {passError && <p className="text-red-400 text-xs mb-2">{passError}</p>}
                    <div className="grid grid-cols-2 gap-3">
                      <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="New Password" className="input text-sm" />
                      <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm" className="input text-sm" />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={authLoading} className="btn-primary flex-1">
                      {authLoading ? <Spinner size="sm" /> : <><FiSave /> Save Changes</>}
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className="btn-secondary px-4">
                      <FiX /> Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 text-sm">
                  {[
                    { icon: FiMail, label: 'Email', value: user?.email },
                    { icon: FiPhone, label: 'Phone', value: user?.phone || 'Not set' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl">
                      <Icon className="text-primary-400 text-base flex-shrink-0" />
                      <div>
                        <p className="text-slate-500 text-xs">{label}</p>
                        <p className="text-white">{value}</p>
                      </div>
                    </div>
                  ))}
                  {user?.address?.city && (
                    <div className="flex items-start gap-3 p-3 bg-slate-800 rounded-xl">
                      <FiMapPin className="text-primary-400 text-base flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-slate-500 text-xs">Address</p>
                        <p className="text-white">{user.address.street}, {user.address.city}, {user.address.state} {user.address.zipCode}, {user.address.country}</p>
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 pt-2">
                    Member since {new Date(user?.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="lg:col-span-2">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <FiPackage className="text-primary-400" /> Recent Orders
                </h3>
                <Link to="/orders" className="text-primary-400 text-xs hover:text-primary-300">View All</Link>
              </div>
              {ordersLoading ? (
                <div className="py-8 flex justify-center"><Spinner size="sm" /></div>
              ) : orders.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-6">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map(order => (
                    <Link
                      key={order._id}
                      to={`/orders/${order._id}`}
                      className="flex items-center justify-between p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors group"
                    >
                      <div>
                        <p className="text-white text-xs font-medium">#{order._id.slice(-8).toUpperCase()}</p>
                        <p className="text-slate-400 text-xs mt-0.5">${order.totalPrice.toFixed(2)}</p>
                        <span className={`badge text-xs border mt-1 ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                      </div>
                      <FiChevronRight className="text-slate-500 group-hover:text-white transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
