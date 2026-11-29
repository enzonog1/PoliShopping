import { useEffect, useRef, useState } from "react";

export const MODALIDADES = [["venda", "Venda"], ["emprestimo", "Empréstimo/Aluguel"], ["troca", "Troca"], ["geral", "Anúncio Geral"]];
export const ESTADOS = [["ativo", "Ativo"], ["em_negociacao", "Em negociação"], ["concluido", "Concluído"], ["inativo", "Inativo"], ["pendente_moderacao", "Pendente de moderação"], ["removido", "Bloqueado/Removido"]];
export const STATUS_PROPOSTA = [["pendente", "Pendente de resposta"], ["aceita", "Aceita"], ["recusada", "Recusada"], ["concluida", "Concluída"]];
export const MOTIVOS = [["improprio", "Conteúdo impróprio"], ["golpe", "Preço abusivo/golpe"], ["proibido", "Item proibido"], ["outros", "Outros"]];
export const ACOES = [["rejeitar", "Rejeitar denúncia (anúncio segue ativo)"], ["advertir", "Advertir anunciante"], ["remover", "Remover anúncio"], ["suspender", "Suspender usuário"]];
const CURTOS = { venda: "Venda", emprestimo: "Empréstimo", troca: "Troca", geral: "Geral" };

export const rotulo = (lista, v) => (lista.find((x) => x[0] === v) || [null, v])[1];
export const reais = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// "★ 4,5" ou null quando ainda não há avaliações
export const estrelas = (v) => (v ? `★ ${Number(v).toFixed(1).replace(".", ",")}` : null);
export const iniciais = (nome = "") => nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
export const idAnuncio = (id) => `#${String(id).padStart(4, "0")}`;
// Liga um input ao estado de um formulário: <input {...campo(f, setF, "nome")} />
export const campo = (f, setF, nome) => ({ value: f[nome], onChange: (e) => setF({ ...f, [nome]: e.target.value }) });

// Texto do preço no cartão: "R$ 650", "R$ 15 / diária", "Troca"...
export function precoTexto(a) {
  if (a.preco == null) return a.modalidade === "troca" ? "Troca" : "Anúncio geral";
  const v = Number(a.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number(a.preco) % 1 ? 2 : 0 });
  return a.modalidade === "emprestimo" ? `${v} / diária` : v;
}

// Devolve o valor só depois de `ms` sem mudanças (evita uma requisição por tecla digitada)
export function useDebounce(valor, ms = 350) {
  const [v, setV] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setV(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return v;
}

const ICONES = {
  carrinho: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M3 4h2.2l2.1 10.4a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6" /></>,
  busca: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  escudo: <><path d="M12 3 4.5 6v5.5c0 4.5 3.1 8 7.5 9.5 4.4-1.5 7.5-5 7.5-9.5V6L12 3Z" /><path d="M12 8.5v4M12 16h.01" /></>,
  escudoCheck: <><path d="M12 3 4.5 6v5.5c0 4.5 3.1 8 7.5 9.5 4.4-1.5 7.5-5 7.5-9.5V6L12 3Z" /><path d="m9 12 2 2 4-4" /></>,
  livro: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15Z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" /></>,
  camiseta: <path d="m8 3-5 3 2 4 3-1v11h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0Z" />,
  chip: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>,
  atividade: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  casa: <><path d="M4 11 12 4l8 7" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></>,
  usuario: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5" /></>,
  usuarios: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.5-3.4 3-5 6-5s5.5 1.6 6 5" /><path d="M16 5a3.2 3.2 0 0 1 0 6M18 15c2 .5 3.4 2 3.6 5" /></>,
  pino: <><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  setaEsq: <path d="M19 12H5m6-6-6 6 6 6" />,
  setaDir: <path d="M5 12h14m-6-6 6 6-6 6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  xCirculo: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>,
  alerta: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16.5h.01" /></>,
  enviar: <><path d="m21 3-9.5 18-2.5-7.5L1.5 11 21 3Z" /><path d="M21 3 9 13.5" /></>,
  chat: <path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-3.9A8 8 0 1 1 20 12Z" />,
  download: <><path d="M12 4v11" /><path d="m7.5 11 4.5 4.5 4.5-4.5" /><path d="M5 20h14" /></>,
  mais: <path d="M12 5v14M5 12h14" />,
  chevron: <path d="m6 9 6 6 6-6" />,
};

export function Icone({ nome, tamanho = 18, ...p }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{ICONES[nome]}</svg>
  );
}

// Escolhe o ícone da categoria pelo nome (categorias novas ganham o ícone de livro)
export function iconeCategoria(nome = "") {
  const n = nome.toLowerCase();
  if (/vest|jaleco/.test(n)) return "camiseta";
  if (/calcul|equip/.test(n)) return "chip";
  if (/eletr|componen/.test(n)) return "atividade";
  if (/morad|vaga/.test(n)) return "casa";
  return "livro";
}

export function Selo({ lista, valor }) {
  return <span className={`selo ${valor}`}>{rotulo(lista, valor)}</span>;
}

export function Badge({ modalidade }) {
  return <span className={`badge ${modalidade}`}>{CURTOS[modalidade] || modalidade}</span>;
}

export function Avatar({ nome, tamanho = 36 }) {
  return <span className="avatar" style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.38 }} aria-hidden="true">{iniciais(nome)}</span>;
}

export function Paginacao({ dados, pagina, setPagina }) {
  if (!dados || (!dados.next && !dados.previous)) return null;
  return (
    <div className="paginacao">
      <button className="sec" disabled={!dados.previous} onClick={() => setPagina(pagina - 1)}>Anterior</button>
      <span>Página {pagina}</span>
      <button className="sec" disabled={!dados.next} onClick={() => setPagina(pagina + 1)}>Próxima</button>
    </div>
  );
}

// Janela de confirmação sobre fundo desfocado (Esc ou clique fora fecham)
export function Modal({ titulo, subtitulo, onFechar, children }) {
  useEffect(() => {
    const tecla = (e) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", tecla);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", tecla); document.body.style.overflow = ""; };
  }, [onFechar]);
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-topo">
          <div><h2>{titulo}</h2>{subtitulo && <p className="mut">{subtitulo}</p>}</div>
          <button type="button" className="icone-btn" aria-label="Fechar" onClick={onFechar}><Icone nome="xCirculo" tamanho={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Seis caixinhas para o código de verificação (aceita colar o código inteiro)
export function CodigoInput({ valor, onChange, desabilitado }) {
  const refs = useRef([]);
  const digitos = Array.from({ length: 6 }, (_, i) => valor[i] || "");
  const foco = (i) => refs.current[Math.max(0, Math.min(5, i))]?.focus();
  const digitar = (i, texto) => {
    const d = texto.replace(/\D/g, "");
    if (!d) return;
    const novo = (valor.slice(0, i) + d).slice(0, 6);
    onChange(novo);
    foco(novo.length);
  };
  const tecla = (i, e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const alvo = digitos[i] ? i : i - 1;
      onChange(valor.slice(0, Math.max(0, alvo)));
      foco(alvo);
    }
  };
  const colar = (e) => {
    e.preventDefault();
    const novo = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(novo);
    foco(novo.length);
  };
  return (
    <div className="otp" onPaste={colar}>
      {digitos.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" maxLength={1} disabled={desabilitado}
          autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`Dígito ${i + 1} do código`}
          className={d ? "cheio" : ""} onChange={(e) => digitar(i, e.target.value)} onKeyDown={(e) => tecla(i, e)} />
      ))}
    </div>
  );
}
