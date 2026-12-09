
import { useState } from 'react'

function VinilForm({ initialData, onSubmit, onCancel, isSubmitting }) {
  const [name, setName] = useState(initialData?.name || '')
  const [artist, setArtist] = useState(initialData?.artist || '')
  const [status, setStatus] = useState(initialData?.status || 'disponivel')
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()

    const newErrors = {}

    if (!name.trim()) {
      newErrors.name = 'O nome do vinil é obrigatório.'
    }

    if (!artist.trim()) {
      newErrors.artist = 'O nome do artista é obrigatório.'
    }

    if (!['disponivel', 'emprestado', 'avariado'].includes(status)) {
      newErrors.status = 'Seleciona um estado válido.'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    onSubmit({
      name: name.trim(),
      artist: artist.trim(),
      status,
    })
  }

  return (
    <form className="data-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="vinil-name">Nome do vinil</label>
        <input
          id="vinil-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="vinil-artist">Artista</label>
        <input
          id="vinil-artist"
          type="text"
          value={artist}
          onChange={(event) => setArtist(event.target.value)}
          required
        />
        {errors.artist && <p className="field-error">{errors.artist}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="vinil-status">Estado</label>
        <select
          id="vinil-status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          required
        >
          <option value="disponivel">Disponível</option>
          <option value="emprestado">Emprestado</option>
          <option value="avariado">Avariado</option>
        </select>
        {errors.status && <p className="field-error">{errors.status}</p>}
      </div>

      <div className="form-actions">
        <button type="button" className="button-secondary" onClick={onCancel}>
          Cancelar
        </button>

        <button type="submit" className="button-primary" disabled={isSubmitting}>
          {isSubmitting ? 'A guardar...' : initialData ? 'Guardar alterações' : 'Adicionar vinil'}
        </button>
      </div>
    </form>
  )
}

export default VinilForm
