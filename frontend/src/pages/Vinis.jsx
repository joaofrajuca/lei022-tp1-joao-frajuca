import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createVinil, deleteVinil, getVinis } from '../services/api'
import VinilForm from '../components/VinilForm'
import ConfirmDialog from '../components/ConfirmDialog'


function Vinis() {
  const { isAdmin } = useAuth()
  const [vinis, setVinis] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedVinil, setSelectedVinil] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function loadVinis() {
    try {
      setLoading(true)
      setError('')
      const data = await getVinis()
      setVinis(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let cancelled = false

  getVinis()
    .then((data) => {
      if (!cancelled) setVinis(data)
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
}, [])

  async function handleCreate(vinil) {
    try {
      setIsSubmitting(true)
      setError('')
      await createVinil(vinil)
      setShowForm(false)
      await loadVinis()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    if (!selectedVinil) return

    try {
      setIsDeleting(true)
      setError('')
      await deleteVinil(selectedVinil.id)
      setSelectedVinil(null)
      await loadVinis()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Vinis</h1>
          <p>Consulta e gere a tua coleção de vinis.</p>
        </div>

      {isAdmin && (
        <button
          className="button-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Fechar formulário' : 'Adicionar vinil'}
        </button>
      )}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}

      {isAdmin && showForm && (
        <section className="form-panel">
          <h2>Novo vinil</h2>
          <VinilForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            isSubmitting={isSubmitting}
          />
        </section>
      )}

      {loading ? (
        <p>A carregar vinis...</p>
      ) : vinis.length === 0 ? (
        <p className="empty-message">Ainda não existem vinis registados.</p>
      ) : (
        <div className="vinis-grid">
          {vinis.map((vinil) => (
            <article className="vinil-card" key={vinil.id}>
              <h2>{vinil.name}</h2>
              <p><strong>Artista:</strong> {vinil.artist}</p>
              <p>
                <strong>Estado:</strong>{' '}
                {vinil.status === 'disponivel'
                  ? 'Disponível'
                  : vinil.status === 'emprestado'
                    ? 'Emprestado'
                    : 'Avariado'}
              </p>

              <div className="card-actions">
                <Link to={`/vinis/${vinil.id}`} className="button-primary">
                  Consultar
                </Link>

              {isAdmin && (
                <button
                  className="button-danger"
                  onClick={() => setSelectedVinil(vinil)}
                >
                  Eliminar
                </button>
            )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(selectedVinil)}
        title="Eliminar vinil"
        message={`Tens a certeza de que pretendes eliminar "${selectedVinil?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setSelectedVinil(null)}
      />
    </main>
  )
}

export default Vinis
