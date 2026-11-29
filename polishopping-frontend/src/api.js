// Endereço da API Django. Para mudar: crie .env com VITE_API_URL=https://seu-servidor/api
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/+$/, "");

const NOMES_CAMPOS = {
  nome_completo: "Nome", email: "E-mail", nusp: "NUSP", password: "Senha", senha_atual: "Senha atual",
  nova_senha: "Nova senha", confirmacao: "Confirmação", titulo: "Título", descricao: "Descrição",
  modalidade: "Modalidade", preco: "Preço", quantidade: "Quantidade", ponto_encontro: "Ponto de encontro",
  categorias: "Categorias", mensagem: "Mensagem", nota: "Nota", comentario: "Comentário",
  motivo: "Motivo", detalhamento: "Detalhamento", justificativa: "Justificativa", anuncio: "Anúncio",
  arquivo: "Foto", codigo: "Código",
};

function achatar(d) {
  if (!d) return "Erro de conexão com o servidor.";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map(achatar).join(" ");
  return Object.entries(d)
    .map(([k, v]) => (k === "detail" || k === "non_field_errors" ? "" : `${NOMES_CAMPOS[k] || k}: `) + achatar(v))
    .join(" ");
}

export class ErroApi extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.status = status;
  }
}

export async function api(caminho, { method = "GET", body, params = {} } = {}) {
  const url = new URL(BASE + caminho);
  for (const [k, v] of Object.entries(params)) {
    for (const x of [].concat(v)) if (x !== "" && x != null) url.searchParams.append(k, x);
  }
  const token = localStorage.getItem("token");
  const ehForm = body instanceof FormData;   // upload de foto: o navegador define o Content-Type
  const headers = ehForm ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Token ${token}`;
  let r;
  try {
    r = await fetch(url, { method, headers, body: body !== undefined ? (ehForm ? body : JSON.stringify(body)) : undefined });
  } catch {
    throw new ErroApi("Não foi possível falar com o servidor.", 0);
  }
  const dados = r.status === 204 ? null : await r.json().catch(() => null);
  if (r.status === 401 && token) {
    // token inválido ou conta suspensa: encerra a sessão e avisa o AuthProvider
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("sessao-expirada"));
  }
  if (!r.ok) throw new ErroApi(dados ? achatar(dados) : `O servidor respondeu com erro ${r.status}.`, r.status);
  return dados;
}
