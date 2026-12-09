const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO_BYTES = 5 * 1024 * 1024;
const LADO_MAXIMO_PX = 512;

export function validarArquivoAvatar(arquivo: File): string | null {
  if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
    return "Envie uma imagem JPG, PNG ou WEBP.";
  }
  if (arquivo.size > TAMANHO_MAXIMO_BYTES) {
    return "A foto deve ter no máximo 5 MB.";
  }
  return null;
}

// Redimensiona no canvas para padronizar em PNG leve antes do envio multipart
export async function prepararAvatarParaEnvio(arquivo: File): Promise<File> {
  const erro = validarArquivoAvatar(arquivo);
  if (erro) {
    throw new Error(erro);
  }

  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => {
      const imagem = new Image();
      imagem.onload = () => {
        const maiorLado = Math.max(imagem.width, imagem.height, 1);
        const escala = Math.min(1, LADO_MAXIMO_PX / maiorLado);
        const largura = Math.max(1, Math.round(imagem.width * escala));
        const altura = Math.max(1, Math.round(imagem.height * escala));

        const canvas = document.createElement("canvas");
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(arquivo);
          return;
        }
        ctx.drawImage(imagem, 0, 0, largura, altura);
        canvas.toBlob((blob) => {
          if (!blob) {
            resolve(arquivo);
            return;
          }
          resolve(new File([blob], "avatar.png", { type: "image/png" }));
        }, "image/png");
      };
      imagem.onerror = () => reject(new Error("Não foi possível ler a imagem selecionada."));
      imagem.src = String(leitor.result);
    };
    leitor.onerror = () => reject(new Error("Erro ao abrir o arquivo de imagem."));
    leitor.readAsDataURL(arquivo);
  });
}
