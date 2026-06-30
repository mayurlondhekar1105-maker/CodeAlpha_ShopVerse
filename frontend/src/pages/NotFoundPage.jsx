import { Link } from 'react-router-dom';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFoundPage = () => (
  <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
    <div className="text-center animate-fade-in">
      <div className="text-8xl font-black text-transparent bg-gradient-to-b from-primary-400 to-slate-800 bg-clip-text leading-none mb-2">
        404
      </div>
      <h1 className="text-3xl font-bold text-white mb-3 mt-4">Page Not Found</h1>
      <p className="text-slate-400 mb-8 max-w-md mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link to="/" className="btn-primary px-8">
          <FiHome /> Go Home
        </Link>
        <button onClick={() => window.history.back()} className="btn-secondary px-8">
          <FiArrowLeft /> Go Back
        </button>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
