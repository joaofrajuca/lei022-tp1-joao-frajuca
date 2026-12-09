
const API_URL = import.meta.env.VITE_API_URL

async function request(endpoint, options = {}) {
  let response

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Não foi possível contactar o servidor. Verifica se a API está ligada.')
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const messages = {
     400: 'Os dados enviados são inválidos.',
     404: 'O registo solicitado não foi encontrado.',
     409: 'Já existe um registo com esses dados ou existe um conflito.',
     500: 'Ocorreu um erro interno no servidor.',
     502: 'Não foi possível contactar o servidor. Verifica se a API está ligada.',
     503: 'O servidor está temporariamente indisponível.',
     504: 'O servidor demorou demasiado tempo a responder.',
    }

    throw new Error(
      data?.error || data?.message || messages[response.status] || 'Ocorreu um erro inesperado.'
    )
  }

  return data
}

// Items
export const getItems = (name = '') =>
  request(`/items${name ? `?name=${encodeURIComponent(name)}` : ''}`)

export const getItem = (id) =>
  request(`/items/${id}`)

export const createItem = (item) =>
  request('/items', {
    method: 'POST',
    body: JSON.stringify(item),
  })

export const updateItem = (id, item) =>
  request(`/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(item),
  })

export const deleteItem = (id) =>
  request(`/items/${id}`, {
    method: 'DELETE',
  })

// Vinis
export const getVinis = () =>
  request('/vinis')

export const getVinil = (id) =>
  request(`/vinis/${id}`)

export const createVinil = (vinil) =>
  request('/vinis', {
    method: 'POST',
    body: JSON.stringify(vinil),
  })

export const updateVinil = (id, vinil) =>
  request(`/vinis/${id}`, {
    method: 'PUT',
    body: JSON.stringify(vinil),
  })

export const deleteVinil = (id) =>
  request(`/vinis/${id}`, {
    method: 'DELETE',
  })
