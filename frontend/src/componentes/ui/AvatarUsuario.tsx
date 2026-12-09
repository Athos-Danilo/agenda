import { resolverUrlAvatar } from "../../biblioteca/api";
import type { TemaAvatar } from "../../tipos/dominio";

const TAMANHOS = {
  pp: "w-7 h-7 text-[0.72rem]",
  pq: "w-9 h-9 text-[0.82rem]",
  md: "w-14 h-14 text-[1.05rem]",
  gg: "w-[82px] h-[82px] text-[1.55rem]",
};

export function AvatarUsuario({
  nome,
  iniciais,
  urlAvatar,
  tema = "sapphire",
  tamanho = "pp",
  className = "",
}: {
  nome: string;
  iniciais: string;
  urlAvatar?: string;
  tema?: TemaAvatar;
  tamanho?: "pp" | "pq" | "md" | "gg";
  className?: string;
}) {
  const urlFinal = resolverUrlAvatar(urlAvatar ?? "");
  const comBorda = tamanho === "md" || tamanho === "gg";

  return (
    <span
      className={`font-bogle avatar-tema--${tema} grid shrink-0 place-items-center overflow-hidden rounded-full ${TAMANHOS[tamanho]} ${
        comBorda
          ? "border-2 border-[var(--w-100)] shadow-[0_8px_20px_-8px_rgba(var(--accent-rgb),0.35),0_0_0_1px_var(--g-80)]"
          : ""
      } ${className}`}
      aria-label={nome}
    >
      {urlFinal ? (
        <img
          src={urlFinal}
          alt={nome}
          className="block h-full w-full object-cover"
        />
      ) : (
        <span>{iniciais || "US"}</span>
      )}
    </span>
  );
}
