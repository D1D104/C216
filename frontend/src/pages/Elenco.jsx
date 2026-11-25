import { useCallback, useEffect, useState } from "react";
import {
  atualizarJogador,
  criarJogador,
  excluirJogador,
  listarJogadores,
} from "../api/jogadores.js";
import Aviso from "../components/Aviso.jsx";
import JogadorForm from "../components/JogadorForm.jsx";
import { calcularIdade, POSICOES, STATUS_JOGADOR } from "../utils/formatos.js";

export default function Elenco() {
  const [jogadores, setJogadores] = useState([]);
  const [estado, setEstado] = useState("carregando");
  const [filtros, setFiltros] = useState({ posicao: "", status: "" });
  const [emEdicao, setEmEdicao] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const carregar = useCallback(async () => {
    try {
      setJogadores(await listarJogadores(filtros));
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

  async function salvar(dados) {
    setSalvando(true);
    setErro("");
    setSucesso("");
    try {
      if (emEdicao) {
        await atualizarJogador(emEdicao.id, dados);
        setSucesso(`${dados.nome} foi atualizado.`);
        setEmEdicao(null);
      } else {
        await criarJogador(dados);
        setSucesso(`${dados.nome} entrou para o elenco.`);
      }
      await carregar();
      return true;
    } catch (falha) {
      setErro(falha.message);
      return false;
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(jogador) {
    if (!window.confirm(`Excluir ${jogador.nome} do elenco?`)) {
      return;
    }
    setErro("");
    setSucesso("");
    try {
      await excluirJogador(jogador.id);
      setSucesso(`${jogador.nome} foi excluído.`);
      if (emEdicao?.id === jogador.id) {
        setEmEdicao(null);
      }
      await carregar();
    } catch (falha) {
      setErro(falha.message);
    }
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
        <h2>{emEdicao ? `Editar ${emEdicao.nome}` : "Novo jogador"}</h2>
        <JogadorForm
          jogador={emEdicao}
          salvando={salvando}
          onSalvar={salvar}
          onCancelar={() => setEmEdicao(null)}
        />
      </section>

      <section className="cartao">
        <div className="cabecalho-secao">
          <h2>Elenco</h2>
          <div className="filtros">
            <select aria-label="Filtrar por posição" name="posicao" onChange={alterarFiltro}>
              <option value="">Todas as posições</option>
              {Object.entries(POSICOES).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
            <select aria-label="Filtrar por status" name="status" onChange={alterarFiltro}>
              <option value="">Todos os status</option>
              {Object.entries(STATUS_JOGADOR).map(([valor, nome]) => (
                <option key={valor} value={valor}>
                  {nome}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Aviso erro={erro} sucesso={sucesso} />

        {estado === "carregando" && <p className="vazio">Carregando elenco...</p>}
        {estado === "erro" && (
          <button className="botao botao-secundario" type="button" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        )}
        {estado === "pronto" && jogadores.length === 0 && (
          <p className="vazio">Nenhum jogador encontrado.</p>
        )}
        {estado === "pronto" && jogadores.length > 0 && (
          <table className="tabela">
            <thead>
              <tr>
                <th>Nº</th>
                <th>Nome</th>
                <th>Posição</th>
                <th>Idade</th>
                <th>Status</th>
                <th>
                  <span className="visualmente-oculto">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {jogadores.map((jogador) => (
                <tr key={jogador.id}>
                  <td className="camisa">{jogador.numero_camisa}</td>
                  <td>{jogador.nome}</td>
                  <td>{POSICOES[jogador.posicao]}</td>
                  <td>{calcularIdade(jogador.data_nascimento)}</td>
                  <td>
                    <span className={`selo selo-${jogador.status}`}>
                      {STATUS_JOGADOR[jogador.status]}
                    </span>
                  </td>
                  <td className="acoes-linha">
                    <button
                      className="botao-link"
                      type="button"
                      aria-label={`Editar ${jogador.nome}`}
                      onClick={() => setEmEdicao(jogador)}
                    >
                      Editar
                    </button>
                    <button
                      className="botao-link perigo"
                      type="button"
                      aria-label={`Excluir ${jogador.nome}`}
                      onClick={() => excluir(jogador)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
