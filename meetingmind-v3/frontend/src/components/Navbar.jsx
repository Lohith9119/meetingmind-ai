import { useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {

  const nav = useNavigate();
  const loc = useLocation();

  const user =
    JSON.parse(localStorage.getItem('mm_user') || '{}');

  function logout() {
    localStorage.removeItem('mm_user');
    nav('/');
  }

  return (
    <nav className="navbar">

      <div className="nb-left">

        <div
          className="nb-logo"
          onClick={() => nav('/dashboard')}
        >
          🧠
          <span>
            Meeting<b>Mind</b>
          </span>
        </div>

        <div className="nb-links">

          <button
            className={`nb-link ${
              loc.pathname === '/dashboard'
                ? 'active'
                : ''
            }`}
            onClick={() => nav('/dashboard')}
          >
            ⚡ Analyze
          </button>

          <button
            className={`nb-link ${
              loc.pathname === '/history'
                ? 'active'
                : ''
            }`}
            onClick={() => nav('/history')}
          >
            🕐 History
          </button>

          <button
            className={`nb-link ${
              loc.pathname === '/reminders'
                ? 'active'
                : ''
            }`}
            onClick={() => nav('/reminders')}
          >
            🔔 Reminders
          </button>

        </div>
      </div>

      <div className="nb-right">

        <div className="nb-badge live">
          <span className="pulse-dot"/>
          Live
        </div>

        {user.name && (
          <div className="nb-user">

            <div className="nb-avatar">
              {user.name[0].toUpperCase()}
            </div>

            <span className="nb-name">
              {user.name}
            </span>

            <button
              className="nb-logout"
              onClick={logout}
            >
              Sign out
            </button>

          </div>
        )}

      </div>

    </nav>
  );
}