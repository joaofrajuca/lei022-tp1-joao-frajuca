
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getItem, updateItem } from '../services/api'
import { useAuth } from '../context/AuthContext'

function ItemDetail() {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    let cancelled = false

    getItem(id)
      .then((data) => {
        if (!cancelled) {
          setItem(data)
          setName(data.name)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  async function handleSubmit(event) {
    event.preventDefault()

    if (!name.trim()) {
      setError('O nome do Item é obrigatório.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')

      const updatedItem = await updateItem(id, { name: name.trim() })
      setItem(updatedItem)
      setName(updatedItem.name)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return <main className="page"><p>A carregar Item...</p></main>
  }

  if (error && !item) {
    return (
      <main className="page">
        <p className="error-message" role="alert">{error}</p>
        <Link to="/items">Voltar aos Items</Link>
      </main>
    )
  }

  if (!item) return null

  return (
    <main className="page">
      <Link to="/items" className="back-link">← Voltar aos Items</Link>

      <div className="page-header">
        <div>
          <h1>{item.name}</h1>
          <p>Detalhes do Item</p>
        </div>

        {isAuthenticated && item.ownerId === user.id && (
  <button
    className="button-primary"
    onClick={() => {
      setName(item.name)
      setError('')
      setEditing(!editing)
    }}
  >
    {editing ? 'Cancelar edição' : 'Editar Item'}
  </button>
)}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {editing ? (
        <section className="form-panel">
          <h2>Editar Item</h2>

          <form className="data-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="item-detail-name">Nome do Item</label>
              <input
                id="item-detail-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="button-secondary"
                onClick={() => {
                  setName(item.name)
                  setError('')
                  setEditing(false)
                }}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="button-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'A guardar...' : 'Guardar alterações'}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="detail-card">
          <p><strong>ID:</strong> {item.id}</p>
          <p><strong>Nome:</strong> {item.name}</p>
        </section>
      )}
    </main>
  )
}

export default ItemDetail
