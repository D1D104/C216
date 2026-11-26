import { useId, useState } from "react";

export default function ResultadoForm({ onSalvar, onCancelar }) {
  const id = useId();
  const [golsPro, setGolsPro] = useState("");
  const [golsContra, setGolsContra] = useState("");

  function enviar(evento) {
    evento.preventDefault();
    onSalvar({ gols_pro: Number(golsPro), gols_contra: Number(golsContra) });
  }

  return (
    <form className="formulario" onSubmit={enviar}>
      <div className="linha">
        <div>
          <label htmlFor={`${id}-pro`}>Gols do Pouso Alegre</label>
          <input
            id={`${id}-pro`}
            type="number"
            min={0}
            max={99}
            value={golsPro}
            onChange={(evento) => setGolsPro(evento.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor={`${id}-contra`}>Gols do adversário</label>
          <input
            id={`${id}-contra`}
            type="number"
            min={0}
            max={99}
            value={golsContra}
            onChange={(evento) => setGolsContra(evento.target.value)}
            required
          />
        </div>
      </div>
      <div className="acoes">
        <button className="botao" type="submit">
          Registrar resultado
        </button>
        <button className="botao botao-secundario" type="button" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
