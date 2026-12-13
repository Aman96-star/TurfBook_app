import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">⚽ TurfConnect</Link>
        <nav className="nav-links">
          <NavLink to="/" end>Home</NavLink>
        </nav>
      </div>
    </header>
  );
}
