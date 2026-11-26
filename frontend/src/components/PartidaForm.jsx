import { useEffect, useId, useState } from "react";
import { COMPETICOES, MANDOS, paraCampoDataHora } from "../utils/formatos.js";

const VAZIO = {
  adversario: "",
  data_hora: "",
  mando: "casa",
  competicao: "campeonato_mineiro",
};

export default function PartidaForm({ partida, salvando, onSalvar, onCancelar }) {
  const id = useId();
  const [campos, setCampos] = useState(VAZIO);

  useEffect(() => {
    setCampos(
      partida
        ? {
            adversario: partida.adversario,
            data_hora: paraCampoDataHora(partida.data_hora),
            mando: partida.mando,
            competicao: partida.competicao,
          }
        : VAZIO,
    );
  }, [partida]);

  function alterar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    const salvou = await onSalvar({
      ...campos,
      adversario: campos.adversario.trim(),
    });
    if (salvou && !partida) {
      setCampos(VAZIO);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label htmlFor={`${id}-adversario`}>Adversário</label>
      <input
        id={`${id}-adversario`}
        name="adversario"
        value={campos.adversario}
        onChange={alterar}
        minLength={2}
        maxLength={80}
        required
      />

      <label htmlFor={`${id}-data`}>Data e hora</label>
      <input
        id={`${id}-data`}
        name="data_hora"
        type="datetime-local"
        value={campos.data_hora}
        onChange={alterar}
        required
      />

      <div className="linha">
        <div>
          <label htmlFor={`${id}-mando`}>Mando</label>
          <select id={`${id}-mando`} name="mando" value={campos.mando} onChange={alterar}>
            {Object.entries(MANDOS).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-competicao`}>Competição</label>
          <select
            id={`${id}-competicao`}
            name="competicao"
            value={campos.competicao}
            onChange={alterar}
          >
            {Object.entries(COMPETICOES).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="acoes">
        <button className="botao" type="submit" disabled={salvando}>
          {partida ? "Salvar alterações" : "Agendar partida"}
        </button>
        {partida && (
          <button className="botao botao-secundario" type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
