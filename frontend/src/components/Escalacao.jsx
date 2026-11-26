import { useEffect, useState } from "react";
import { listarJogadores } from "../api/jogadores.js";
import { definirEscalacao, obterEscalacao } from "../api/partidas.js";
import { POSICOES } from "../utils/formatos.js";

const TITULARES = 11;

export default function Escalacao({ partida, onSalva, onErro }) {
  const somenteLeitura = partida.status === "encerrada";
  const [disponiveis, setDisponiveis] = useState([]);
  const [escalados, setEscalados] = useState([]);
  const [selecionados, setSelecionados] = useState(new Set());
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    Promise.all([obterEscalacao(partida.id), listarJogadores({ status: "disponivel" })])
      .then(([escalacao, jogadores]) => {
        if (!ativo) {
          return;
        }
        setEscalados(escalacao.jogadores);
        setDisponiveis(jogadores);
        setSelecionados(new Set(escalacao.jogadores.map((jogador) => jogador.id)));
      })
      .catch((falha) => onErro(falha.message))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [partida.id, onErro]);

  function alternar(jogadorId) {
    setSelecionados((atuais) => {
      const proximos = new Set(atuais);
      if (proximos.has(jogadorId)) {
        proximos.delete(jogadorId);
      } else {
        proximos.add(jogadorId);
      }
      return proximos;
    });
  }

  async function salvar() {
    setSalvando(true);
    try {
      const escalacao = await definirEscalacao(partida.id, [...selecionados]);
      setEscalados(escalacao.jogadores);
      onSalva();
    } catch (falha) {
      onErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <p className="vazio">Carregando escalação...</p>;
  }

  if (somenteLeitura) {
    return escalados.length === 0 ? (
      <p className="contador">Nenhuma escalação registrada para esta partida.</p>
    ) : (
      <ol className="lista-escalacao">
        {escalados.map((jogador) => (
          <li key={jogador.id}>
            {jogador.numero_camisa} · {jogador.nome} ({POSICOES[jogador.posicao]})
          </li>
        ))}
      </ol>
    );
  }

  const goleiros = disponiveis.filter(
    (jogador) => selecionados.has(jogador.id) && jogador.posicao === "goleiro",
  ).length;

  return (
    <div>
      <p className="contador">
        {selecionados.size}/{TITULARES} selecionados · {goleiros} goleiro(s)
      </p>
      {disponiveis.length === 0 ? (
        <p className="contador">Nenhum jogador disponível no elenco.</p>
      ) : (
        <ul className="lista-escalacao">
          {disponiveis.map((jogador) => (
            <li key={jogador.id}>
              <label>
                <input
                  type="checkbox"
                  checked={selecionados.has(jogador.id)}
                  onChange={() => alternar(jogador.id)}
                />
                {jogador.numero_camisa} · {jogador.nome} ({POSICOES[jogador.posicao]})
              </label>
            </li>
          ))}
        </ul>
      )}
      <button className="botao" type="button" onClick={salvar} disabled={salvando}>
        Salvar escalação
      </button>
    </div>
  );
}
