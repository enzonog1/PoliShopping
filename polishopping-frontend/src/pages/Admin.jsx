import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { MODALIDADES, MOTIVOS, Icone, Paginacao, campo, reais, rotulo } from "../componentes.jsx";

// MOD001: fila de moderação (lista à esquerda, detalhes e ação à direita)
export function Moderacao() {
  const [dados, setDados] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [selId, setSelId] = useState(null);
  const [just, setJust] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let vivo = true;
    api("/denuncias/", { params: { status: "aberta", page: pagina } })
      .then((d) => vivo && setDados(d))
      .catch((x) => vivo && setErro(x.message));
    return () => { vivo = false; };
  }, [pagina, versao]);

  const lista = dados?.results || [];
  const sel = lista.find((d) => d.id === selId) || lista[0];

  const decidir = async (tipo) => {
    if (tipo === "remover" && !just.trim()) return setErro("Escreva a justificativa antes de remover o anúncio.");
    setErro(""); setAviso(""); setEnviando(true);
    try {
      await api("/moderacao/", { method: "POST", body: { denuncia: sel.id, tipo, justificativa: just.trim() } });
      setJust(""); setSelId(null);
      setAviso("Ação registrada.");
      // se era o último item de uma página que não é a primeira, volta uma página
      if (lista.length === 1 && pagina > 1) setPagina(pagina - 1);
      else setVersao((v) => v + 1);
    } catch (x) { setErro(x.message); }
    finally { setEnviando(false); }
  };
  return (
    <div className="pagina larga">
      <h1>Painel de Moderação de Segurança</h1>
      <p className="subtitulo">Controle e mantenha a comunidade do PoliShopping livre de golpistas e anúncios fora de contexto.</p>
      {aviso && <p className="ok" role="status">{aviso}</p>}
      <div className="moderacao">
        <div className="card">
          <h2 className="secao">Fila de Anúncios Sinalizados</h2>
          {dados && lista.length === 0 && <p className="vazio">Nenhuma denúncia pendente.</p>}
          <ul className="fila">
            {lista.map((d) => (
              <li key={d.id}>
                <button type="button" className={`fila-item ${sel?.id === d.id ? "ativo" : ""}`} onClick={() => { setSelId(d.id); setErro(""); setJust(""); }}>
                  <span className="fila-topo"><b>{d.anuncio_titulo}</b><span className="selo-flag">Sinalizado</span></span>
                  <span className="fila-motivo">Motivo: {rotulo(MOTIVOS, d.motivo)}</span>
                  <span className="fila-meta">Denúncia #{d.id} • {new Date(d.criado_em).toLocaleDateString("pt-BR")}</span>
                </button>
              </li>
            ))}
          </ul>
          <Paginacao dados={dados} pagina={pagina} setPagina={setPagina} />
        </div>
        <div className="card">
          {!sel ? <p className="vazio">Selecione uma denúncia na fila.</p> : (
            <>
              <p className="eyebrow">Detalhes do anúncio sob revisão</p>
              <h2 className="titulo-revisao"><Link to={`/anuncios/${sel.anuncio}`}>{sel.anuncio_titulo}</Link></h2>
              <div className="historico">
                <h3>Histórico da Denúncia</h3>
                <p>{sel.detalhamento}</p>
                <small>{rotulo(MOTIVOS, sel.motivo)} • registrada em {new Date(sel.criado_em).toLocaleDateString("pt-BR")}</small>
              </div>
              <label className="rotulo-forte">Justificativa para a Ação de Moderação
                <textarea maxLength={300} value={just} onChange={(e) => setJust(e.target.value)} placeholder="Obrigatória ao remover o anúncio. Quando houver advertência, o texto é enviado ao anunciante por e-mail." />
              </label>
              {erro && <p className="erro" role="alert">{erro}</p>}
              <div className="acoes3">
                <button className="verde" disabled={enviando} onClick={() => decidir("rejeitar")}>Aprovar / Manter</button>
                <button className="ambar" disabled={enviando} onClick={() => decidir("advertir")}>Advertir Usuário</button>
                <button className="vermelho" disabled={enviando} onClick={() => decidir("remover")}>Remover Anúncio</button>
              </div>
              <button type="button" className="link perigo-link" disabled={enviando}
                onClick={() => window.confirm("Suspender a conta do anunciante?") && decidir("suspender")}>Suspender conta do anunciante</button>
            </>
          )}
        </div>
      </div>
      {!dados && !erro && <p className="mut">Carregando…</p>}
      {!sel && erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}

function Barras({ titulo, itens }) {
  const max = Math.max(1, ...itens.map((i) => i.total));
  return (
    <div className="card">
      <h3 className="secao">{titulo}</h3>
      {itens.length === 0 && <p className="mut">Sem dados no período.</p>}
      {itens.map((i, n) => (
        <div className="barra" key={`${i.rotulo}-${n}`}>
          <div className="barra-rotulo"><span>{i.rotulo}</span><b>{i.total}</b></div>
          <div className="barra-trilho"><i style={{ width: `${(i.total / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

const CORES_ROSCA = { venda: "#0a5cab", emprestimo: "#10b981", troca: "#f5b315", geral: "#94a3b8" };
const NOMES_ROSCA = { venda: "Vendas", emprestimo: "Empréstimos", troca: "Trocas", geral: "Gerais" };

function Rosca({ itens }) {
  const total = itens.reduce((s, i) => s + i.total, 0);
  if (!total) return <div className="card"><h3 className="secao">Distribuição por Modalidade</h3><p className="mut">Sem dados no período.</p></div>;
  let acc = 0;
  const fatias = itens.map((i) => {
    const ini = acc; acc += (i.total / total) * 100;
    return `${CORES_ROSCA[i.modalidade] || "#94a3b8"} ${ini}% ${acc}%`;
  });
  return (
    <div className="card">
      <h3 className="secao">Distribuição por Modalidade</h3>
      <div className="rosca-linha">
        <div className="rosca" style={{ background: `conic-gradient(${fatias.join(", ")})` }} role="img"
          aria-label={itens.map((i) => `${NOMES_ROSCA[i.modalidade]}: ${Math.round((i.total / total) * 100)}%`).join(", ")} />
        <ul className="legenda">
          {itens.map((i) => (
            <li key={i.modalidade}><i style={{ background: CORES_ROSCA[i.modalidade] }} />{NOMES_ROSCA[i.modalidade] || i.modalidade} ({Math.round((i.total / total) * 100)}%)</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Baixa os números exibidos como CSV (separador ";" e BOM para o Excel em português abrir certo)
function exportarCsv(d) {
  const linhas = [["Indicador", "Detalhe", "Valor"]];
  linhas.push(["Usuários ativos", "", d.usuarios_ativos], ["Valor total de vendas concluídas", "", d.valor_total_vendas]);
  linhas.push(["Denúncias atendidas", "", d.denuncias_atendidas], ["Denúncias abertas", "", d.denuncias_abertas]);
  d.anuncios_por_categoria.forEach((i) => linhas.push(["Anúncios por categoria", i.categorias__nome || "Sem categoria", i.total]));
  d.anuncios_por_modalidade.forEach((i) => linhas.push(["Anúncios por modalidade", rotulo(MODALIDADES, i.modalidade), i.total]));
  d.negociacoes_concluidas_por_mes.forEach((i) => linhas.push(["Negociações concluídas por mês", new Date(i.mes).toLocaleDateString("pt-BR", { month: "2-digit", year: "numeric" }), i.total]));
  const csv = linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = "polishopping-metricas.csv"; a.click();
  URL.revokeObjectURL(url);
}

// DASH001: entidade multidimensional (categoria × modalidade × período) com totalizações
export function Dashboard() {
  const [f, setF] = useState({ inicio: "", fim: "", categoria: "" });
  const [cats, setCats] = useState([]);
  const [d, setD] = useState(null);
  const [erro, setErro] = useState("");
  useEffect(() => { api("/categorias/").then(setCats).catch(() => { }); }, []);
  useEffect(() => {
    let vivo = true;
    setErro("");
    api("/dashboard/", { params: f }).then((r) => vivo && setD(r)).catch((x) => vivo && setErro(x.message));
    return () => { vivo = false; };
  }, [f]);

  const matriz = d?.matriz_categoria_modalidade || [];
  const nomesCat = [...new Set(matriz.map((m) => m.categorias__nome))];
  const celula = (c, m) => matriz.find((x) => x.categorias__nome === c && x.modalidade === m)?.total || 0;
  return (
    <div className="pagina larga">
      <div className="linha topo-pagina">
        <div>
          <h1>Métricas e Analytics da Plataforma</h1>
          <p className="subtitulo">Acompanhe o crescimento, engajamento e métricas de anúncios ativos no PoliShopping.</p>
        </div>
        <button className="azul" disabled={!d} onClick={() => exportarCsv(d)}><Icone nome="download" tamanho={16} /> Exportar Dados (CSV)</button>
      </div>
      <div className="card filtros-dash">
        <b>Filtrar Analytics por:</b>
        <label>De<input type="date" {...campo(f, setF, "inicio")} /></label>
        <label>Até<input type="date" {...campo(f, setF, "fim")} /></label>
        <label>Categoria
          <select {...campo(f, setF, "categoria")}>
            <option value="">Todas</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </label>
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {!d && !erro && <p className="mut">Carregando…</p>}
      {d && (
        <>
          <div className="kpis">
            <div className="card"><span>Usuários Ativos USP</span><b>{d.usuarios_ativos.toLocaleString("pt-BR")}</b><small>Alunos com e-mail @usp.br validados</small></div>
            <div className="card"><span>Volume Estimado de Negócios</span><b>{reais(d.valor_total_vendas)}</b><small>Soma das vendas concluídas</small></div>
            <div className="card"><span>Denúncias</span><b>{d.denuncias_abertas}</b><small>abertas • {d.denuncias_atendidas} já atendidas</small></div>
          </div>
          <div className="duas-colunas">
            <Barras titulo="Anúncios Criados por Categoria" itens={d.anuncios_por_categoria.map((i) => ({ rotulo: i.categorias__nome || "Sem categoria", total: i.total }))} />
            <Rosca itens={d.anuncios_por_modalidade} />
          </div>
          <div className="duas-colunas">
            <Barras titulo="Negociações Concluídas por Mês" itens={d.negociacoes_concluidas_por_mes.map((i) => ({ rotulo: new Date(i.mes).toLocaleDateString("pt-BR", { month: "2-digit", year: "numeric" }), total: i.total }))} />
            <div className="card tabela">
              <h3 className="secao">Categoria × Modalidade</h3>
              <table>
                <thead><tr><th></th>{MODALIDADES.map(([v, r]) => <th key={v}>{r}</th>)}</tr></thead>
                <tbody>
                  {nomesCat.map((c) => (
                    <tr key={c ?? "sem"}><th>{c || "Sem categoria"}</th>{MODALIDADES.map(([v]) => <td key={v}>{celula(c, v)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
