
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        Vinis
      </NavLink>

      <div className="navbar-links">
        <NavLink to="/" end>
          Início
        </NavLink>

        <NavLink to="/vinis">
          Vinis
        </NavLink>

        <NavLink to="/items">
          Items
        </NavLink>

        {isAuthenticated ? (
          <>
            <span>{user.email} ({user.role})</span>

            <button
              type="button"
              className="button-secondary"
              onClick={logout}
            >
              Terminar sessão
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">
              Iniciar sessão
            </NavLink>

            <NavLink to="/registar">
              Registar
            </NavLink>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
