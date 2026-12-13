import React, { useContext, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FavoritesContext } from '../context/FavoritesContext';
import { supabase } from '../supabaseClient';
import { LogOut, User } from 'lucide-react';
import Logo from './Logo';
import './Header.css';

const Header = () => {
  const { favorites } = useContext(FavoritesContext);
  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Տեղային ստուգում
    const localAuth = localStorage.getItem('isAdminLoggedIn');
    if (localAuth === 'true') {
      setSession({ user: { email: 'Armennn' } });
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem('isAdminLoggedIn');
    await supabase.auth.signOut();
    setSession(null);
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo-container">
          <Logo width={180} height={50} className="header-logo" />
        </Link>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
            Գլխավոր
          </NavLink>
          <NavLink to="/add-car" className={({ isActive }) => isActive ? 'active' : ''}>
            Ավելացնել
          </NavLink>
          {session ? (
            <>
              <NavLink to="/admin" className={({ isActive }) => isActive ? 'active' : ''}>
                Admin
              </NavLink>
              <button onClick={handleLogout} className="logout-btn" title="Դուրս գալ">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>
              <User size={18} /> Մուտք
            </NavLink>
          )}
          <NavLink to="/favorites" className={({ isActive }) => isActive ? 'active' : ''}>
            Իմ ընտրածները {favorites.length > 0 && <span className="fav-count">{favorites.length}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;
