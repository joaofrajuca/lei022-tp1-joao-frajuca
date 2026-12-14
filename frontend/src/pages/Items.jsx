import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import {
  createItem,
  deleteItem,
  getItems,
  updateItem,
} from '../services/api'
import ConfirmDialog from '../components/ConfirmDialog'

function Items() {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [editingItem, setEditingItem] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  async function loadItems(searchTerm = search) {
    try {
      setLoading(true)
      setError('')
      const data = await getItems(searchTerm)
      setItems(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

 useEffect(() => {
  let cancelled = false

  getItems('')
    .then((data) => {
      if (!cancelled) setItems(data)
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
  async function handleSubmit(event) {
    event.preventDefault()

    if (!name.trim()) {
      setError('O nome do Item é obrigatório.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')

      if (editingItem) {
        await updateItem(editingItem.id, { name: name.trim() })
      } else {
        await createItem({ name: name.trim() })
      }

      setName('')
      setEditingItem(null)
      await loadItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function startEditing(item) {
    setEditingItem(item)
    setName(item.name)
  }

  function cancelEditing() {
    setEditingItem(null)
    setName('')
  }

  async function handleDelete() {
    if (!selectedItem) return

    try {
      setIsDeleting(true)
      setError('')
      await deleteItem(selectedItem.id)
      setSelectedItem(null)
      await loadItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    await loadItems(search)
  }

  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Items</h1>
          <p>Consulta, pesquisa e gere os Items.</p>
        </div>
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}
      {isAuthenticated && (
      <section className="form-panel">
        <h2>{editingItem ? 'Editar Item' : 'Adicionar Item'}</h2>
        <form className="data-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="item-name">Nome do Item</label>
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            {editingItem && (
              <button
                type="button"
                className="button-secondary"
                onClick={cancelEditing}
              >
                Cancelar
              </button>
            )}

            <button
              type="submit"
              className="button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'A guardar...'
                : editingItem
                  ? 'Guardar alterações'
                  : 'Adicionar Item'}
            </button>
          </div>
        </form>
      </section>
)}

      <section className="search-panel">
        <h2>Pesquisar Items</h2>

        <form className="search-form" onSubmit={handleSearch}>
          <label htmlFor="item-search">Nome</label>
          <input
            id="item-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Pesquisar por nome..."
          />

          <button type="submit" className="button-primary">
            Pesquisar
          </button>

          <button
            type="button"
            className="button-secondary"
            onClick={() => {
              setSearch('')
              loadItems('')
            }}
          >
            Limpar
          </button>
        </form>
      </section>

      <section className="items-section">
        <h2>Lista de Items</h2>

        {loading ? (
          <p>A carregar Items...</p>
        ) : items.length === 0 ? (
          <p className="empty-message">Não foram encontrados Items.</p>
        ) : (
          <div className="items-list">
            {items.map((item) => (
              <article className="item-card" key={item.id}>
                <div>
                  <h3>
                    <Link to={`/items/${item.id}`}>{item.name}</Link>
                  </h3>
                  <p>ID: {item.id}</p>
                </div>

              {isAuthenticated && (
                <div className="card-actions">
                  <button
                    className="button-secondary"
                    onClick={() => startEditing(item)}
                  >
                    Editar
                  </button>

                  <button
                    className="button-danger"
                    onClick={() => setSelectedItem(item)}
                  >
                    Eliminar
                  </button>
                </div>
              )}
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(selectedItem)}
        title="Eliminar Item"
        message={`Tens a certeza de que pretendes eliminar "${selectedItem?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setSelectedItem(null)}
      />
    </main>
  )
}

export default Items
