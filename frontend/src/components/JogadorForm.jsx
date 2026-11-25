import { useEffect, useId, useState } from "react";
import { POSICOES, STATUS_JOGADOR } from "../utils/formatos.js";

const VAZIO = {
  nome: "",
  posicao: "goleiro",
  numero_camisa: "",
  data_nascimento: "",
  status: "disponivel",
};

export default function JogadorForm({ jogador, salvando, onSalvar, onCancelar }) {
  const id = useId();
  const [campos, setCampos] = useState(VAZIO);

  useEffect(() => {
    setCampos(jogador ? { ...VAZIO, ...jogador } : VAZIO);
  }, [jogador]);

  function alterar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    const salvou = await onSalvar({
      nome: campos.nome.trim(),
      posicao: campos.posicao,
      numero_camisa: Number(campos.numero_camisa),
      data_nascimento: campos.data_nascimento,
      status: campos.status,
    });
    if (salvou && !jogador) {
      setCampos(VAZIO);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <label htmlFor={`${id}-nome`}>Nome</label>
      <input
        id={`${id}-nome`}
        name="nome"
        value={campos.nome}
        onChange={alterar}
        minLength={2}
        maxLength={80}
        required
      />

      <div className="linha">
        <div>
          <label htmlFor={`${id}-camisa`}>Camisa</label>
          <input
            id={`${id}-camisa`}
            name="numero_camisa"
            type="number"
            min={1}
            max={99}
            value={campos.numero_camisa}
            onChange={alterar}
            required
          />
        </div>
        <div>
          <label htmlFor={`${id}-posicao`}>Posição</label>
          <select id={`${id}-posicao`} name="posicao" value={campos.posicao} onChange={alterar}>
            {Object.entries(POSICOES).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="linha">
        <div>
          <label htmlFor={`${id}-nascimento`}>Nascimento</label>
          <input
            id={`${id}-nascimento`}
            name="data_nascimento"
            type="date"
            value={campos.data_nascimento}
            onChange={alterar}
            required
          />
        </div>
        <div>
          <label htmlFor={`${id}-status`}>Status</label>
          <select id={`${id}-status`} name="status" value={campos.status} onChange={alterar}>
            {Object.entries(STATUS_JOGADOR).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="acoes">
        <button className="botao" type="submit" disabled={salvando}>
          {jogador ? "Salvar alterações" : "Cadastrar jogador"}
        </button>
        {jogador && (
          <button className="botao botao-secundario" type="button" onClick={onCancelar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
