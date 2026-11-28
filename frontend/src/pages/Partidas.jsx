import { useCallback, useEffect, useState } from "react";
import {
  atualizarPartida,
  criarPartida,
  excluirPartida,
  listarPartidas,
  registrarResultado,
} from "../api/partidas.js";
import Aviso from "../components/Aviso.jsx";
import Escalacao from "../components/Escalacao.jsx";
import PartidaForm from "../components/PartidaForm.jsx";
import ResultadoForm from "../components/ResultadoForm.jsx";
import {
  COMPETICOES,
  formatarDataHora,
  MANDOS,
  resultadoDaPartida,
  textoDoConfronto,
} from "../utils/formatos.js";

export default function Partidas() {
  const [partidas, setPartidas] = useState([]);
  const [estado, setEstado] = useState("carregando");
  const [filtros, setFiltros] = useState({ status: "", competicao: "" });
  const [emEdicao, setEmEdicao] = useState(null);
  const [painel, setPainel] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setPartidas(await listarPartidas(filtros));
      setEstado("pronto");
    } catch (falha) {
      setErro(falha.message);
      setEstado("erro");
    }
  }, [filtros]);

  useEffect(() => {
    setEstado("carregando");
    carregar();
  }, [carregar]);

  const mostrarErro = useCallback((mensagem) => {
    setSucesso("");
    setErro(mensagem);
  }, []);

  function mostrarSucesso(mensagem) {
    setErro("");
    setSucesso(mensagem);
  }

  async function salvar(dados) {
    setSalvando(true);
    try {
      if (emEdicao) {
        await atualizarPartida(emEdicao.id, dados);
        mostrarSucesso(`Partida contra ${dados.adversario} atualizada.`);
        setEmEdicao(null);
      } else {
        await criarPartida(dados);
        mostrarSucesso(`Partida contra ${dados.adversario} agendada.`);
      }
      await carregar();
      return true;
    } catch (falha) {
      mostrarErro(falha.message);
      return false;
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(partida) {
    if (!window.confirm(`Excluir a partida contra ${partida.adversario}?`)) {
      return;
    }
    try {
      await excluirPartida(partida.id);
      mostrarSucesso(`Partida contra ${partida.adversario} excluída.`);
      await carregar();
    } catch (falha) {
      mostrarErro(falha.message);
    }
  }

  async function salvarResultado(partida, placar) {
    try {
      await registrarResultado(partida.id, placar);
      mostrarSucesso(`Resultado contra ${partida.adversario} registrado.`);
      setPainel(null);
      await carregar();
    } catch (falha) {
      mostrarErro(falha.message);
    }
  }

  function alternarPainel(partida, tipo) {
    const aberto = painel?.id === partida.id && painel.tipo === tipo;
    setPainel(aberto ? null : { id: partida.id, tipo });
  }

  function tentarNovamente() {
    setErro("");
    setEstado("carregando");
    carregar();
  }

  function alterarFiltro(evento) {
    const { name, value } = evento.target;
    setFiltros((atuais) => ({ ...atuais, [name]: value }));
  }

  return (
    <div className="grade">
      <section className="cartao">
        <h2>{emEdicao ? "Editar partida" : "Nova partida"}</h2>
        <PartidaForm
          partida={emEdicao}
          salvando={salvando}
          onSalvar={salvar}
          onCancelar={() => setEmEdicao(null)}
        />
      </section>

      <section className="cartao">
        <div className="cabecalho-secao">
          <h2>Partidas</h2>
          <div className="filtros">
            <select aria-label="Filtrar por situação" name="status" onChange={alterarFiltro}>
              <option value="">Todas</option>
              <option value="agendada">Agendadas</option>
              <option value="encerrada">Encerradas</option>
            </select>
            <select aria-label="Filtrar por competição" name="competicao" onChange={alterarFiltro}>
              <option value="">Todas as competições</option>
              {Object.entries(COMPETICOES).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Aviso erro={erro} sucesso={sucesso} />

        {estado === "carregando" && <p className="vazio">Carregando partidas...</p>}
        {estado === "erro" && (
          <button className="botao botao-secundario" type="button" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        )}
        {estado === "pronto" && partidas.length === 0 && (
          <p className="vazio">Nenhuma partida encontrada.</p>
        )}
        {estado === "pronto" && partidas.length > 0 && (
          <ul className="lista-partidas" aria-label="Partidas">
            {partidas.map((partida) => {
              const resultado = resultadoDaPartida(partida);
              const agendada = partida.status === "agendada";
              return (
                <li key={partida.id} className="partida">
                  <div className="partida-topo">
                    <div>
                      <h3>{textoDoConfronto(partida)}</h3>
                      <p>
                        {formatarDataHora(partida.data_hora)} · {COMPETICOES[partida.competicao]} ·{" "}
                        {MANDOS[partida.mando]}
                      </p>
                    </div>
                    <span className={`selo selo-${resultado ?? "agendada"}`}>
                      {resultado ?? "Agendada"}
                    </span>
                  </div>

                  <div className="acoes">
                    <button
                      className="botao-link"
                      type="button"
                      onClick={() => alternarPainel(partida, "escalacao")}
                    >
                      {agendada ? "Escalação" : "Ver escalação"}
                    </button>
                    {agendada && (
                      <>
                        <button
                          className="botao-link"
                          type="button"
                          onClick={() => alternarPainel(partida, "resultado")}
                        >
                          Resultado
                        </button>
                        <button
                          className="botao-link"
                          type="button"
                          onClick={() => setEmEdicao(partida)}
                        >
                          Editar
                        </button>
                        <button
                          className="botao-link perigo"
                          type="button"
                          onClick={() => excluir(partida)}
                        >
                          Excluir
                        </button>
                      </>
                    )}
                  </div>

                  {painel?.id === partida.id && (
                    <div className="painel">
                      {painel.tipo === "resultado" ? (
                        <ResultadoForm
                          onSalvar={(placar) => salvarResultado(partida, placar)}
                          onCancelar={() => setPainel(null)}
                        />
                      ) : (
                        <Escalacao
                          partida={partida}
                          onSalva={() => mostrarSucesso("Escalação salva.")}
                          onErro={mostrarErro}
                        />
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
