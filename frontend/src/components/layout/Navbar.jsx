import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out', 'See you soon');
    navigate('/');
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          Athenaeum Library
        </Link>
        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end>Catalog</NavLink>
          {user && <NavLink to="/orders">My rentals</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin/books">Manage books</NavLink>}
        </nav>
        <div className="nav-actions">
          <NavLink to="/cart" className="cart-link">
            Cart
            {cart.totalItems > 0 && <span className="badge-count">{cart.totalItems}</span>}
          </NavLink>
          {user ? (
            <>
              <span className="nav-user" title={user.email}>{user.name}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-accent btn-sm">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
