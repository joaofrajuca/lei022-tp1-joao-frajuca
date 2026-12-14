
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login as loginRequest } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setError('')

      const data = await loginRequest({
        email: email.trim(),
        password,
      })

      login(data)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Iniciar sessão</h1>
          <p>Entra na tua conta para aceder às funcionalidades disponíveis.</p>
        </div>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      <section className="form-panel">
        <form className="data-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'A entrar...' : 'Iniciar sessão'}
            </button>
          </div>
        </form>

        <p>
          Ainda não tens conta? <Link to="/registar">Regista-te</Link>
        </p>
      </section>
    </main>
  )
}

export default Login
