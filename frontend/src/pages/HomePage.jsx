import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedProducts, fetchProducts } from '../store/slices/productSlice.js';
import ProductCard from '../components/ProductCard.jsx';
import { PageSpinner } from '../components/Spinner.jsx';
import {
  FiArrowRight, FiShield, FiTruck, FiRefreshCw, FiHeadphones
} from 'react-icons/fi';

const CATEGORIES = [
  { name: 'Electronics', icon: '💻', color: 'from-blue-600 to-blue-900', count: '120+' },
  { name: 'Clothing', icon: '👗', color: 'from-pink-600 to-pink-900', count: '300+' },
  { name: 'Books', icon: '📚', color: 'from-amber-600 to-amber-900', count: '500+' },
  { name: 'Home & Garden', icon: '🏡', color: 'from-green-600 to-green-900', count: '200+' },
  { name: 'Sports', icon: '⚽', color: 'from-orange-600 to-orange-900', count: '150+' },
  { name: 'Beauty', icon: '💄', color: 'from-purple-600 to-purple-900', count: '80+' },
];

const FEATURES = [
  { icon: FiTruck, title: 'Free Shipping', desc: 'On orders over $100' },
  { icon: FiShield, title: 'Secure Payment', desc: '100% protected' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day return policy' },
  { icon: FiHeadphones, title: '24/7 Support', desc: 'Dedicated support' },
];

const HomePage = () => {
  const dispatch = useDispatch();
  const { featuredProducts, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchFeaturedProducts());
  }, [dispatch]);

  return (
    <div className="page-wrapper">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-primary-950">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-900/20 rounded-full blur-3xl" />
        </div>

        <div className="container-xl relative z-10 text-center pt-20 pb-10">
          <div className="inline-flex items-center gap-2 bg-primary-950 border border-primary-800 text-primary-400 px-4 py-2 rounded-full text-sm font-medium mb-6 animate-fade-in">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
            New Arrivals Every Week
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6 animate-slide-up">
            Shop Smarter,{' '}
            <span className="bg-gradient-to-r from-primary-400 via-blue-400 to-primary-300 bg-clip-text text-transparent">
              Live Better
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Discover thousands of premium products across all categories. Unbeatable prices, fast delivery, and hassle-free returns.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/products" className="btn-primary text-base px-8 py-3.5 shadow-xl shadow-primary-900/50">
              Shop Now <FiArrowRight />
            </Link>
            <Link to="/products?featured=true" className="btn-outline text-base px-8 py-3.5">
              Featured Products
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 max-w-md mx-auto mt-16 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {[['10K+', 'Products'], ['50K+', 'Customers'], ['99%', 'Satisfaction']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-black text-white">{val}</div>
                <div className="text-xs text-slate-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" className="w-full">
            <path d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z" fill="rgb(2 6 23)" />
          </svg>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-slate-950 py-12">
        <div className="container-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="w-12 h-12 bg-primary-950 border border-primary-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="text-primary-400 text-xl" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{title}</p>
                  <p className="text-slate-500 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-slate-950">
        <div className="container-xl">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle !mb-0">Handpicked top sellers just for you</p>
            </div>
            <Link to="/products?featured=true" className="btn-outline text-sm py-2 px-4 hidden sm:inline-flex">
              View All <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <PageSpinner text="Loading products..." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to="/products" className="btn-outline text-sm py-2 px-6">
              View All Products <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-slate-950">
        <div className="container-xl">
          <div className="text-center mb-12">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Browse our wide range of product categories</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className={`group bg-gradient-to-br ${cat.color} p-6 rounded-2xl text-center hover:scale-105 transition-all duration-300 border border-white/10 hover:border-white/20 hover:shadow-2xl`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{cat.icon}</div>
                <p className="text-white font-semibold text-sm">{cat.name}</p>
                <p className="text-white/60 text-xs mt-0.5">{cat.count} items</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-slate-950">
        <div className="container-xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-700 via-primary-600 to-blue-600 p-12 text-center">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNCI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0zNHY2aDZ2LTZoLTZ6bS0xOCAzNHY2aDZ2LTZoLTZ6bTAtMzR2Nmg2di02aC02em0zNiAxOHY2aDZ2LTZoLTZ6bS0zNiAwdjZoNnYtNmgtNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40" />
            <div className="relative z-10">
              <h2 className="text-4xl font-black text-white mb-3">Get 20% Off Your First Order</h2>
              <p className="text-white/80 text-lg mb-8">Sign up today and unlock exclusive deals and early access to new arrivals.</p>
              <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-3.5 rounded-xl hover:bg-slate-100 transition-all duration-200 active:scale-95 text-base">
                Create Free Account <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
