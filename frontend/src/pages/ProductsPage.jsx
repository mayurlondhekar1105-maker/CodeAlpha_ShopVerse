import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, setFilters, resetFilters } from '../store/slices/productSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { PageSpinner } from '../components/Spinner.jsx';
import { FiSearch, FiFilter, FiX, FiSliders } from 'react-icons/fi';

const CATEGORIES = ['all', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
];

const ProductsPage = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, loading, filters, page, pages, total } = useSelector((state) => state.products);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    sort: 'newest',
    minPrice: '',
    maxPrice: '',
    rating: '',
  });

  const loadProducts = useCallback((currentPage = 1) => {
    const params = { page: currentPage, limit: 12 };
    if (localFilters.search) params.search = localFilters.search;
    if (localFilters.category && localFilters.category !== 'all') params.category = localFilters.category;
    if (localFilters.sort) params.sort = localFilters.sort;
    if (localFilters.minPrice) params.minPrice = localFilters.minPrice;
    if (localFilters.maxPrice) params.maxPrice = localFilters.maxPrice;
    if (localFilters.rating) params.rating = localFilters.rating;
    if (searchParams.get('featured')) params.featured = 'true';
    dispatch(fetchProducts(params));
  }, [dispatch, localFilters, searchParams]);

  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setLocalFilters({ search: '', category: 'all', sort: 'newest', minPrice: '', maxPrice: '', rating: '' });
    setSearchParams({});
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadProducts(1);
  };

  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wide">Search</h3>
        <form onSubmit={handleSearch}>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search products..."
              value={localFilters.search}
              onChange={e => handleFilterChange('search', e.target.value)}
              className="input pl-9 text-sm py-2.5"
            />
          </div>
        </form>
      </div>

      {/* Category */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wide">Category</h3>
        <div className="space-y-1">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => handleFilterChange('category', cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                localFilters.category === cat
                  ? 'bg-primary-700 text-white font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wide">Sort By</h3>
        <select
          value={localFilters.sort}
          onChange={e => handleFilterChange('sort', e.target.value)}
          className="input text-sm py-2.5"
        >
          {SORT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wide">Price Range</h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min $"
            value={localFilters.minPrice}
            onChange={e => handleFilterChange('minPrice', e.target.value)}
            className="input text-sm py-2.5"
            min="0"
          />
          <input
            type="number"
            placeholder="Max $"
            value={localFilters.maxPrice}
            onChange={e => handleFilterChange('maxPrice', e.target.value)}
            className="input text-sm py-2.5"
            min="0"
          />
        </div>
      </div>

      {/* Min Rating */}
      <div>
        <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wide">Min Rating</h3>
        <div className="space-y-1">
          {['', '4', '3', '2'].map(r => (
            <button
              key={r}
              onClick={() => handleFilterChange('rating', r)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                localFilters.rating === r
                  ? 'bg-primary-700 text-white font-medium'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {r ? `${r}★ & Above` : 'Any Rating'}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleReset}
        className="btn-secondary w-full text-sm py-2.5"
      >
        <FiX /> Reset Filters
      </button>
    </div>
  );

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              {localFilters.category !== 'all' ? localFilters.category : 'All Products'}
            </h1>
            <p className="text-slate-400 text-sm mt-1">{total} products found</p>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden btn-secondary text-sm py-2 px-4"
          >
            <FiSliders /> Filters
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar — Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="card p-5 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <FiFilter /> Filters
                </h2>
              </div>
              <FilterSidebar />
            </div>
          </aside>

          {/* Mobile Sidebar */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-80 bg-slate-900 border-l border-slate-800 overflow-y-auto">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-semibold text-white text-lg">Filters</h2>
                    <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white">
                      <FiX className="text-xl" />
                    </button>
                  </div>
                  <FilterSidebar />
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            {loading ? (
              <PageSpinner text="Loading products..." />
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
                <p className="text-slate-400 mb-6">Try adjusting your search or filter criteria</p>
                <button onClick={handleReset} className="btn-primary">Reset Filters</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  pages={pages}
                  onPageChange={(p) => loadProducts(p)}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
