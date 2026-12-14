import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getVinil, updateVinil } from '../services/api'
import VinilForm from '../components/VinilForm'
import { useAuth } from '../context/AuthContext'

function VinilDetail() {
  const { id } = useParams()
  const { isAdmin } = useAuth()

  const [vinil, setVinil] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadVinil() {
      try {
        setLoading(true)
        setError('')
        const data = await getVinil(id)
        setVinil(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadVinil()
  }, [id])

  async function handleUpdate(updatedVinil) {
    try {
      setIsSubmitting(true)
      setError('')
      const data = await updateVinil(id, updatedVinil)
      setVinil(data)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return <main className="page"><p>A carregar vinil...</p></main>
  }

  if (error && !vinil) {
    return (
      <main className="page">
        <p className="error-message" role="alert">{error}</p>
        <Link to="/vinis">Voltar aos vinis</Link>
      </main>
    )
  }

  if (!vinil) return null

  const statusLabels = {
    disponivel: 'Disponível',
    emprestado: 'Emprestado',
    avariado: 'Avariado',
  }

  return (
    <main className="page">
      <Link to="/vinis" className="back-link">← Voltar aos vinis</Link>

      <div className="page-header">
        <div>
          <h1>{vinil.name}</h1>
          <p>Detalhes do vinil</p>
        </div>

      {isAdmin && (
        <button
          className="button-primary"
          onClick={() => setEditing(!editing)}
        >
          {editing ? 'Cancelar edição' : 'Editar vinil'}
        </button>
        )}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {editing ? (
        <section className="form-panel">
          <h2>Editar vinil</h2>
          <VinilForm
            key={vinil.id}
            initialData={vinil}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            isSubmitting={isSubmitting}
          />
        </section>
      ) : (
        <section className="detail-card">
          <p><strong>ID:</strong> {vinil.id}</p>
          <p><strong>Nome:</strong> {vinil.name}</p>
          <p><strong>Artista:</strong> {vinil.artist}</p>
          <p><strong>Estado:</strong> {statusLabels[vinil.status] || vinil.status}</p>
          <p>
            <strong>Data de criação:</strong>{' '}
            {new Date(vinil.createdAt).toLocaleString('pt-PT')}
          </p>
        </section>
      )}
    </main>
  uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuvvvvvvvvvvvvjiiiiIUiiiiiiiiiiiiiiiiiiiiiiIJ)
}

export default VinilDetail
