import { useEffect, useRef, useState } from "react";

export const MODALIDADES = [["venda", "Venda"], ["emprestimo", "Empréstimo/Aluguel"], ["troca", "Troca"], ["geral", "Anúncio geral"]];
export const ESTADOS = [["ativo", "Ativo"], ["em_negociacao", "Em negociação"], ["concluido", "Concluído"], ["inativo", "Inativo"], ["pendente_moderacao", "Pendente de moderação"], ["removido", "Bloqueado/Removido"]];
export const STATUS_PROPOSTA = [["pendente", "Pendente de resposta"], ["aceita", "Aceita"], ["recusada", "Recusada"], ["concluida", "Concluída"]];
export const MOTIVOS = [["improprio", "Conteúdo impróprio"], ["golpe", "Preço abusivo/golpe"], ["proibido", "Item proibido"], ["outros", "Outros"]];
export const ACOES = [["rejeitar", "Rejeitar denúncia (anúncio segue ativo)"], ["advertir", "Advertir anunciante"], ["remover", "Remover anúncio"], ["suspender", "Suspender usuário"]];
// Texto curto da etiqueta colorida dos cartões
export const TAGS = { venda: "Venda", emprestimo: "Empréstimo", troca: "Troca", geral: "Geral" };
// Locais sugeridos para o encontro (o campo aceita texto livre também)
export const LOCAIS = [
  "Saguão do Prédio do Biênio (Próximo à Seção de Alunos)", "Grêmio Politécnico", "Vão livre da Poli",
  "Biblioteca da Elétrica", "Biblioteca da Mecânica", "Praça do Relógio",
];

export const rotulo = (lista, v) => (lista.find((x) => x[0] === v) || [null, v])[1];
export const reais = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
// "R$ 650" quando o valor é inteiro, "R$ 650,50" quando não
export const reaisCurto = (v) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(Number(v)) ? 0 : 2 });
export const precoTexto = (a) => {
  if (a.modalidade === "venda") return reaisCurto(a.preco);
  if (a.modalidade === "emprestimo") return `${reaisCurto(a.preco)} / diária`;
  return a.modalidade === "troca" ? "Troca" : "A combinar";
};
// "★ 4,5" ou null quando ainda não há avaliações
export const estrelas = (v) => (v ? `★ ${Number(v).toFixed(1).replace(".", ",")}` : null);
export const iniciais = (nome = "") => nome.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");
// Liga um input ao estado de um formulário: <input {...campo(f, setF, "nome")} />
export const campo = (f, setF, nome) => ({ value: f[nome], onChange: (e) => setF({ ...f, [nome]: e.target.value }) });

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
  carrinho: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6" /></>,
  busca: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  escudo: <><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3z" /><path d="M12 8.5v4M12 15.5h.01" /></>,
  escudoOk: <><path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3z" /><path d="m9 12 2 2 4-4" /></>,
  pino: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  usuario: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  usuarios: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-3.5 3.5-5.5 7-5.5s7 2 7 5.5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6c2.3.6 4 2.3 4 5.4" /></>,
  etiqueta: <><path d="M3 12V4h8l10 10-8 8L3 12z" /><circle cx="7.5" cy="8.5" r="1.2" /></>,
  voltar: <path d="M19 12H5M12 19l-7-7 7-7" />,
  fechar: <path d="M18 6 6 18M6 6l12 12" />,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z" />,
  enviar: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />,
  baixar: <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 21h16" />,
  mais: <path d="M12 5v14M5 12h14" />,
  alerta: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5M12 16h.01" /></>,
};
export function Icone({ nome, tamanho = 18 }) {
  return (
    <svg className="icone" width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONES[nome]}
    </svg>
  );
}

// Janela modal (Esc ou clique fora fecham)
export function Modal({ titulo, subtitulo, onFechar, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onFechar();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onFechar]);
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
        <div className="modal-topo">
          <div>
            <h2 id="modal-titulo">{titulo}</h2>
            {subtitulo && <p className="mut">{subtitulo}</p>}
          </div>
          <button type="button" className="fechar" aria-label="Fechar" onClick={onFechar}><Icone nome="fechar" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Seis caixinhas para o código de verificação (aceita colar o código inteiro)
export function CodigoInput({ valor, onChange, disabled }) {
  const refs = useRef([]);
  const foca = (i) => refs.current[Math.max(0, Math.min(i, 5))]?.focus();
  const digitar = (i, e) => {
    const d = e.target.value.replace(/\D/g, "").slice(-1);
    if (!d) return;
    onChange((valor.slice(0, i) + d + valor.slice(i + 1)).slice(0, 6));
    foca(i + 1);
  };
  const tecla = (i, e) => {
    if (e.key !== "Backspace") return;
    e.preventDefault();
    if (valor[i]) onChange(valor.slice(0, i) + valor.slice(i + 1));
    else if (i > 0) { onChange(valor.slice(0, i - 1) + valor.slice(i)); foca(i - 1); }
  };
  const colar = (e) => {
    e.preventDefault();
    const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(d);
    foca(d.length);
  };
  return (
    <div className="codigo" onPaste={colar}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i} ref={(el) => (refs.current[i] = el)} className={valor[i] ? "cheio" : ""} value={valor[i] || ""}
          inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} aria-label={`Dígito ${i + 1} do código`}
          disabled={disabled} onChange={(e) => digitar(i, e)} onKeyDown={(e) => tecla(i, e)} onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

export function Selo({ lista, valor }) {
  return <span className={`selo ${valor}`}>{rotulo(lista, valor)}</span>;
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
