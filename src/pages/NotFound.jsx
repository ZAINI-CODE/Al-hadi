import { Link, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';

export default function NotFound() {
  const location = useLocation();
  const { isAuthenticated } = useData();
  const isAdminContext = isAuthenticated === true && location.pathname.startsWith('/admin/');

  return (
    <div className={`flex flex-col items-center justify-center text-center py-24 px-4 ${isAdminContext ? '' : 'min-h-[60vh]'}`}>
      <div className="text-5xl font-bold text-emerald-500 mb-3">404</div>
      <p className={`text-sm mb-6 ${isAdminContext ? 'text-gray-400' : 'text-stone-500'}`}>That page doesn't exist.</p>
      <Link
        to={isAdminContext ? '/admin' : '/'}
        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium"
      >
        {isAdminContext ? 'Back to Dashboard' : 'Back to Home'}
      </Link>
    </div>
  );
}
