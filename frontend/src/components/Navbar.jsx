
import { NavLink } from 'react-router-dom'

function Navbar() {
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
      </div>
    </nav>
  )
}

export default Navbar
