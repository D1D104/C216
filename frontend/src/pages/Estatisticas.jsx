import { useEffect, useState } from "react";
import { obterEstatisticas } from "../api/estatisticas.js";
import Aviso from "../components/Aviso.jsx";
import { COMPETICOES } from "../utils/formatos.js";

export default function Estatisticas() {
  const [competicao, setCompeticao] = useState("");
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;
    setDados(null);
    setErro("");
    obterEstatisticas(competicao)
      .then((resposta) => ativo && setDados(resposta))
      .catch((falha) => ativo && setErro(falha.message));
    return () => {
      ativo = false;
    };
  }, [competicao]);

  return (
    <section className="cartao">
      <div className="cabecalho-secao">
        <h2>Desempenho do time</h2>
        <select
          aria-label="Filtrar por competição"
          value={competicao}
          onChange={(evento) => setCompeticao(evento.target.value)}
        >
          <option value="">Todas as competições</option>
          {Object.entries(COMPETICOES).map(([valor, nome]) => (
            <option key={valor} value={valor}>
              {nome}
            </option>
          ))}
        </select>
      </div>

      <Aviso erro={erro} />
      {!dados && !erro && <p className="vazio">Carregando estatísticas...</p>}
      {dados && dados.jogos === 0 && (
        <p className="vazio">Nenhuma partida encerrada ainda. Registre um resultado.</p>
      )}
      {dados && dados.jogos > 0 && (
        <>
          <div className="numeros">
            <Numero titulo="Jogos" valor={dados.jogos} />
            <Numero titulo="Vitórias" valor={dados.vitorias} />
            <Numero titulo="Empates" valor={dados.empates} />
            <Numero titulo="Derrotas" valor={dados.derrotas} />
            <Numero titulo="Gols pró" valor={dados.gols_pro} />
            <Numero titulo="Gols contra" valor={dados.gols_contra} />
            <Numero titulo="Saldo" valor={dados.saldo_gols} />
          </div>
          <div className="numero" style={{ marginTop: 12 }}>
            <span>Aproveitamento</span>
            <strong data-testid="aproveitamento">{dados.aproveitamento}%</strong>
            <div className="barra">
              <div style={{ width: `${dados.aproveitamento}%` }} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function Numero({ titulo, valor }) {
  return (
    <div className="numero">
      <span>{titulo}</span>
      <strong>{valor}</strong>
    </div>
  );
}
