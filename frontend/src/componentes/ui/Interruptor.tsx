export function Interruptor({
  id,
  marcado,
  aoAlternar,
  rotuloAria,
}: {
  id?: string;
  marcado: boolean;
  aoAlternar: (novoValor: boolean) => void;
  rotuloAria?: string;
}) {
  return (
    <label className="ios-switch" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={marcado}
        aria-label={rotuloAria}
        onChange={(e) => aoAlternar(e.target.checked)}
      />
      <span className="ios-switch-track" aria-hidden="true" />
    </label>
  );
}
