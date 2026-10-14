import { useEffect, useState } from "react";

function App() {
  const [status, setStatus] = useState("Verificando API...");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Erro na API");
        }
        return response.json();
      })
      .then((data) => setStatus(data.message))
      .catch(() => setStatus("Erro ao conectar com a API"));
  }, []);

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Sistema Financeiro - Baja UEA</h1>
      <p>{status}</p>
    </main>
  );
}

export default App;
