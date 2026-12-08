import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  return (
    <nav className="navbar">
      <Link className="brand" to="/" aria-label="SwiftParcel home">
        <img className="brand-mark" src="/swiftparcel-mark.svg" alt="" />
        <span>Swift<span>Parcel</span></span>
      </Link>
      <div className="nav-links">
        {token && role === 'customer' && (
          <>
            <NavLink to="/book"><span className="nav-icon">+</span> Book</NavLink>
            <NavLink to="/my-parcels"><span className="nav-icon">&#9638;</span> My Parcels</NavLink>
          </>
        )}
        {role === 'agent' && <NavLink to="/agent"><span className="nav-icon">&#9881;</span> Agent Panel</NavLink>}
        {role === 'admin' && <NavLink to="/admin"><span className="nav-icon">&#9881;</span> Admin</NavLink>}
        {token && <button className="logout-button" type="button" onClick={logout}>Logout</button>}
      </div>
    </nav>
  );
}
