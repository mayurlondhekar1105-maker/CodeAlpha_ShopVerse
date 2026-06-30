import { Link } from 'react-router-dom';
import { MdStorefront } from 'react-icons/md';
import { FiGithub, FiTwitter, FiInstagram, FiFacebook, FiMail } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const links = {
    Shop: [
      { label: 'All Products', to: '/products' },
      { label: 'Electronics', to: '/products?category=Electronics' },
      { label: 'Clothing', to: '/products?category=Clothing' },
      { label: 'Home & Garden', to: '/products?category=Home+%26+Garden' },
      { label: 'Sports', to: '/products?category=Sports' },
    ],
    Account: [
      { label: 'Login', to: '/login' },
      { label: 'Register', to: '/register' },
      { label: 'My Profile', to: '/profile' },
      { label: 'My Orders', to: '/orders' },
    ],
    Support: [
      { label: 'FAQ', to: '#' },
      { label: 'Shipping Info', to: '#' },
      { label: 'Returns', to: '#' },
      { label: 'Contact Us', to: '#' },
    ],
  };

  const socials = [
    { icon: FiGithub, href: '#' },
    { icon: FiTwitter, href: '#' },
    { icon: FiInstagram, href: '#' },
    { icon: FiFacebook, href: '#' },
  ];

  return (
    <footer className="bg-slate-950 border-t border-slate-800 mt-20">
      <div className="container-xl py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl text-white mb-4">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <MdStorefront className="text-white text-lg" />
              </div>
              <span className="bg-gradient-to-r from-primary-400 to-blue-300 bg-clip-text text-transparent">
                ShopVerse
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs mb-6">
              Your premium destination for quality products. Shop with confidence — secure payments, fast shipping, easy returns.
            </p>
            <div className="flex items-center gap-3">
              {socials.map(({ icon: Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-primary-700 transition-all duration-200"
                >
                  <Icon className="text-base" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">{title}</h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-slate-400 hover:text-primary-400 text-sm transition-colors duration-200"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t border-slate-800">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h4 className="text-white font-semibold mb-1">Subscribe to our newsletter</h4>
              <p className="text-slate-400 text-sm">Get the latest deals and updates.</p>
            </div>
            <form className="flex gap-2 w-full md:w-auto" onSubmit={(e) => e.preventDefault()}>
              <div className="relative flex-1 md:w-64">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="input pl-9 py-2.5 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary py-2.5 px-5 text-sm whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-sm">
          <p>© {currentYear} ShopVerse. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
