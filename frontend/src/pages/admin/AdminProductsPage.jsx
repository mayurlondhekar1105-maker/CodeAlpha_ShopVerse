import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts, createProduct, updateProduct, deleteProduct
} from '../../store/slices/productSlice.js';
import { PageSpinner } from '../../components/Spinner.jsx';
import Spinner from '../../components/Spinner.jsx';
import Pagination from '../../components/Pagination.jsx';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food'];

const emptyForm = {
  name: '', description: '', price: '', comparePrice: '', category: 'Electronics',
  brand: '', stock: '', isFeatured: false, tags: '',
  images: [{ url: '', alt: '' }],
};

const AdminProductsPage = () => {
  const dispatch = useDispatch();
  const { products, loading, page, pages, total } = useSelector((state) => state.products);

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchProducts({ page: 1, limit: 10 }));
  }, [dispatch]);

  const loadPage = (p) => {
    dispatch(fetchProducts({ page: p, limit: 10, search: search || undefined }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchProducts({ page: 1, limit: 10, search: search || undefined }));
  };

  const openCreate = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      comparePrice: product.comparePrice || '',
      category: product.category,
      brand: product.brand || '',
      stock: product.stock,
      isFeatured: product.isFeatured || false,
      tags: product.tags?.join(', ') || '',
      images: product.images?.length ? product.images : [{ url: '', alt: '' }],
    });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageChange = (i, field, value) => {
    setForm(prev => {
      const images = [...prev.images];
      images[i] = { ...images[i], [field]: value };
      return { ...prev, images };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: parseFloat(form.price),
      comparePrice: parseFloat(form.comparePrice) || 0,
      stock: parseInt(form.stock),
      tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
      images: form.images.filter(img => img.url),
    };
    const result = editingProduct
      ? await dispatch(updateProduct({ id: editingProduct._id, ...payload }))
      : await dispatch(createProduct(payload));
    if (!result.error) {
      setShowModal(false);
      dispatch(fetchProducts({ page: 1, limit: 10 }));
    }
    setSaving(false);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const result = await dispatch(deleteProduct(id));
    if (!result.error) toast.success('Product deleted');
  };

  if (loading && products.length === 0) return <div className="pt-20"><PageSpinner /></div>;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        <div className="flex items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Products</h1>
            <p className="text-slate-400 text-sm mt-1">{total} products total</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <FiPlus /> Add Product
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6 max-w-md">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="input pl-9 text-sm py-2.5" />
          </div>
          <button type="submit" className="btn-secondary text-sm py-2.5 px-4">Search</button>
        </form>

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 border-b border-slate-800">
                <tr className="text-slate-400 text-xs">
                  <th className="text-left px-5 py-4">Product</th>
                  <th className="text-left px-3 py-4">Category</th>
                  <th className="text-left px-3 py-4">Price</th>
                  <th className="text-left px-3 py-4">Stock</th>
                  <th className="text-left px-3 py-4">Featured</th>
                  <th className="text-left px-3 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {products.map(product => (
                  <tr key={product._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=80'}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded-lg bg-slate-700 flex-shrink-0"
                          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=80'; }}
                        />
                        <div>
                          <p className="text-white font-medium line-clamp-1">{product.name}</p>
                          <p className="text-slate-500 text-xs">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4"><span className="badge bg-primary-950 text-primary-400">{product.category}</span></td>
                    <td className="px-3 py-4 text-white font-semibold">${product.price.toFixed(2)}</td>
                    <td className="px-3 py-4">
                      <span className={`font-semibold ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>{product.stock}</span>
                    </td>
                    <td className="px-3 py-4">
                      <span className={`badge text-xs ${product.isFeatured ? 'bg-yellow-950 text-yellow-400' : 'bg-slate-800 text-slate-500'}`}>
                        {product.isFeatured ? '⭐ Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(product)} className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-950 rounded-lg transition-all">
                          <FiEdit2 />
                        </button>
                        <button onClick={() => handleDelete(product._id, product.name)} className="p-2 text-red-400 hover:text-red-300 hover:bg-red-950 rounded-lg transition-all">
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Pagination page={page} pages={pages} onPageChange={loadPage} />
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 py-4 z-10">
              <h2 className="text-lg font-bold text-white">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <FiX className="text-xl" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Product Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required className="input" placeholder="e.g. Apple MacBook Pro" />
              </div>
              <div>
                <label className="label">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} required rows={3} className="input resize-none" placeholder="Product description..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Price ($) *</label>
                  <input name="price" value={form.price} onChange={handleChange} required type="number" min="0" step="0.01" className="input" placeholder="99.99" />
                </div>
                <div>
                  <label className="label">Compare Price ($)</label>
                  <input name="comparePrice" value={form.comparePrice} onChange={handleChange} type="number" min="0" step="0.01" className="input" placeholder="129.99" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="input">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Brand</label>
                  <input name="brand" value={form.brand} onChange={handleChange} className="input" placeholder="e.g. Apple" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Stock *</label>
                  <input name="stock" value={form.stock} onChange={handleChange} required type="number" min="0" className="input" placeholder="100" />
                </div>
                <div>
                  <label className="label">Tags (comma-separated)</label>
                  <input name="tags" value={form.tags} onChange={handleChange} className="input" placeholder="laptop, apple, premium" />
                </div>
              </div>
              <div>
                <label className="label">Image URL</label>
                <input
                  value={form.images[0]?.url || ''}
                  onChange={e => handleImageChange(0, 'url', e.target.value)}
                  className="input" placeholder="https://example.com/image.jpg"
                />
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="featured" name="isFeatured" checked={form.isFeatured} onChange={handleChange} className="w-4 h-4 rounded accent-primary-600" />
                <label htmlFor="featured" className="text-slate-300 text-sm cursor-pointer">Mark as Featured Product</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex-1 py-3">
                  {saving ? <Spinner size="sm" /> : <><FiSave /> {editingProduct ? 'Update' : 'Create'} Product</>}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary px-6">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
