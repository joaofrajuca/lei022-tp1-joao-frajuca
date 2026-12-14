
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerRequest } from '../services/api'

function Register() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (password !== confirmPassword) {
      setError('As passwords não coincidem.')
      return
    }

    if (password.length < 12 || password.length > 128) {
      setError('A password deve ter entre 12 e 128 caracteres.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')

      await registerRequest({
        email: email.trim(),
        password,
      })

      navigate('/login', {
        state: { message: 'Conta criada com sucesso. Já podes iniciar sessão.' },
      })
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
          <h1>Criar conta</h1>
          <p>Regista-te para poderes gerir os teus Items.</p>
        </div>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      <section className="form-panel">
        <form className="data-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
            <small>A password deve ter entre 12 e 128 caracteres.</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">Confirmar password</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'A criar conta...' : 'Registar'}
            </button>
          </div>
        </form>

        <p>
          Já tens conta? <Link to="/login">Inicia sessão</Link>
        </p>
      </section>
    </main>
  )
}

export default Register
