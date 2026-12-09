
function Home() {
  return (
    <main className="page">
      <section className="welcome">
        <h1>Gestão de Coleção de Vinis</h1>
        <p>
          Bem-vindo à aplicação de gestão da tua coleção.
          Aqui podes consultar, adicionar, editar e remover vinis e Items.
        </p>
      </section>

      <section className="home-cards">
        <article className="home-card">
          <h2>Vinis</h2>
          <p>Consulta e gere os vinis da coleção.</p>
          <a href="/vinis">Ver vinis</a>
        </article>

        <article className="home-card">
          <h2>Items</h2>
          <p>Consulta e gere os Items.</p>
          <a href="/items">Ver Items</a>
        </article>
      </section>
    </main>
  )
}

export default Home
