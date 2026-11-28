export default function Aviso({ erro, sucesso }) {
  if (erro) {
    return (
      <div className="aviso aviso-erro" role="alert">
        {erro}
      </div>
    );
  }
  if (sucesso) {
    return <output className="aviso aviso-sucesso">{sucesso}</output>;
  }
  return null;
}
