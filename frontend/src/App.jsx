
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Home from './pages/Home'
import Vinis from './pages/Vinis'
import VinilDetail from './pages/VinilDetail'
import Items from './pages/Items'
import ItemDetail from './pages/ItemDetail'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/vinis" element={<Vinis />} />
        <Route path="/vinis/:id" element={<VinilDetail />} />
        <Route path="/items" element={<Items />} />
        <Route path="/items/:id" element={<ItemDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registar" element={<Register />} />

        <Route
          path="*"
          element={
            <main className="page">
              <h1>Página não encontrada</h1>
              <p>O endereço que procuras não existe.</p>
            </main>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
