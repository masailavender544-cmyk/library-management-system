import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { clearToken, getToken } from '../lib/auth';

export default function Navbar() {
  const { count } = useReadingList();
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  useEffect(() => {
    const sync = () => setLoggedIn(!!getToken());
    window.addEventListener('auth-changed', sync);
    return () => window.removeEventListener('auth-changed', sync);
  }, []);

  function handleLogout() {
    clearToken();
    navigate('/login');
  }

  return (
    <nav style={{ display: 'flex', gap: '1rem', padding: '1rem', alignItems: 'center' }}>
      <Link to="/">Books</Link>
      <Link to="/book-space">Book a space</Link>
      <span aria-label="Reading list count">Reading list: {count}</span>
      <span style={{ marginLeft: 'auto', display: 'flex', gap: '1rem' }}>
        {loggedIn ? (
          <button onClick={handleLogout}>Log out</button>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}