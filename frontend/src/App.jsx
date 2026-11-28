import { useState } from "react";
import Elenco from "./pages/Elenco.jsx";
import Partidas from "./pages/Partidas.jsx";
import Estatisticas from "./pages/Estatisticas.jsx";

const ABAS = [
  { id: "elenco", nome: "Elenco", Pagina: Elenco },
  { id: "partidas", nome: "Partidas", Pagina: Partidas },
  { id: "estatisticas", nome: "Estatísticas", Pagina: Estatisticas },
];

export default function App() {
  const [abaAtual, setAbaAtual] = useState("elenco");
  const { Pagina } = ABAS.find((aba) => aba.id === abaAtual);

  return (
    <>
      <header className="topo">
        <div className="conteudo topo-conteudo">
          <div className="marca">
            <span className="escudo" aria-hidden="true">
              PA
            </span>
            <div>
              <strong>Pouso Alegre FC</strong>
              <small>Gestão do time</small>
            </div>
          </div>
          <nav className="abas" aria-label="Seções">
            {ABAS.map((aba) => (
              <button
                key={aba.id}
                type="button"
                className={aba.id === abaAtual ? "aba ativa" : "aba"}
                aria-current={aba.id === abaAtual ? "page" : undefined}
                onClick={() => setAbaAtual(aba.id)}
              >
                {aba.nome}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="conteudo">
        <Pagina />
      </main>
    </>
  );
}
