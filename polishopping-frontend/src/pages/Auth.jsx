import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { MODALIDADES, MOTIVOS, ESTADOS, Paginacao, Selo, campo, estrelas, reais, rotulo, useDebounce } from "../componentes.jsx";

function Cartao({ a }) {
  return (
    <Link to={`/anuncios/${a.id}`} className="card anuncio">
      {a.fotos[0] ? <img src={a.fotos[0].arquivo} alt={a.titulo} loading="lazy" /> : <div className="sem-foto" aria-hidden="true">Sem foto</div>}
      <div className="corpo">
        <p className="preco">{a.preco != null ? reais(a.preco) : rotulo(MODALIDADES, a.modalidade)}</p>
        <h3>{a.titulo}</h3>
        <p className="mut">{a.preco != null && `${rotulo(MODALIDADES, a.modalidade)} · `}{a.ponto_encontro}</p>
        <p className="mut">{a.dono.nome_completo}{estrelas(a.dono.reputacao_media) && ` · ${estrelas(a.dono.reputacao_media)}`}</p>
        {a.estado !== "ativo" && <Selo lista={ESTADOS} valor={a.estado} />}
      </div>
    </Link>
  );
}

// PRO003: catálogo com busca e filtros
export function Catalogo() {
  const vazio = { q: "", categoria: "", modalidade: "", preco_min: "", preco_max: "" };
  const [cats, setCats] = useState([]);
  const [f, setF] = useState(vazio);
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");
  const fAtraso = useDebounce(f); // busca só depois que a pessoa para de digitar

  useEffect(() => { api("/categorias/").then(setCats).catch(() => { }); }, []);
  useEffect(() => {
    let vivo = true; // ignora respostas antigas que chegam fora de ordem
    setErro("");
    api("/anuncios/", { params: { ...fAtraso, page: pagina } })
      .then((d) => vivo && setDados(d))
      .catch((x) => vivo && setErro(x.message));
    return () => { vivo = false; };
  }, [fAtraso, pagina]);

  const mudar = (k, v) => { setPagina(1); setF({ ...f, [k]: v }); };
  return (
    <>
      <section className="hero">
        <h1>Compre, venda e troque na Poli</h1>
        <p>Anúncios da comunidade da Escola Politécnica: livros, calculadoras, material de estudo e muito mais, com encontro presencial no campus.</p>
        <input className="busca" type="search" aria-label="Buscar anúncios" placeholder="Buscar por título ou descrição" value={f.q} onChange={(e) => mudar("q", e.target.value)} />
      </section>
      <div className="filtros card">
        <select aria-label="Categoria" value={f.categoria} onChange={(e) => mudar("categoria", e.target.value)}>
          <option value="">Todas as categorias</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
        <select aria-label="Modalidade" value={f.modalidade} onChange={(e) => mudar("modalidade", e.target.value)}>
          <option value="">Todas as modalidades</option>
          {MODALIDADES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
        <input type="number" min="0" aria-label="Preço mínimo" placeholder="Preço mín." value={f.preco_min} onChange={(e) => mudar("preco_min", e.target.value)} />
        <input type="number" min="0" aria-label="Preço máximo" placeholder="Preço máx." value={f.preco_max} onChange={(e) => mudar("preco_max", e.target.value)} />
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {dados && dados.results.length === 0 && (
        <div className="vazio">
          <p>Nenhum anúncio foi encontrado com os critérios selecionados.</p>
          <button className="sec" onClick={() => { setPagina(1); setF(vazio); }}>Limpar filtros</button>
        </div>
      )}
      <div className="grade">{dados?.results.map((a) => <Cartao key={a.id} a={a} />)}</div>
      <Paginacao dados={dados} pagina={pagina} setPagina={setPagina} />
    </>
  );
}

// PRO003 (detalhes), NEG001 (proposta) e DEN001 (denúncia)
export function Detalhe() {
  const { id } = useParams();
  const { user } = useAuth();
  const [a, setA] = useState(null);
  const [nomes, setNomes] = useState({});
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [painel, setPainel] = useState("");
  const [feitos, setFeitos] = useState({}); // evita enviar a mesma proposta/denúncia duas vezes
  const [msg, setMsg] = useState("");
  const [den, setDen] = useState({ motivo: "improprio", detalhamento: "" });
  const [foto, setFoto] = useState(0);

  useEffect(() => {
    let vivo = true;
    setA(null); setErro(""); setAviso(""); setPainel(""); setFeitos({}); setFoto(0);
    api(`/anuncios/${id}/`).then((d) => vivo && setA(d)).catch((x) => vivo && setErro(x.message));
    api("/categorias/").then((cs) => vivo && setNomes(Object.fromEntries(cs.map((c) => [c.id, c.nome])))).catch(() => { });
    return () => { vivo = false; };
  }, [id]);

  const enviar = async (tipo, caminho, corpo, ok) => {
    setErro(""); setAviso("");
    try { await api(caminho, { method: "POST", body: corpo }); setAviso(ok); setPainel(""); setFeitos({ ...feitos, [tipo]: true }); }
    catch (x) { setErro(x.message); }
  };
  if (!a) return erro ? <p className="erro" role="alert">{erro}</p> : <p className="mut">Carregando…</p>;
  const dono = user && user.id === a.dono.id;
  return (
    <article className="card detalhe">
      <div className="detalhe-grid">
        <div className="galeria">
          {a.fotos.length > 0 ? (
            <>
              <img className="principal" src={a.fotos[foto]?.arquivo} alt={a.titulo} />
              {a.fotos.length > 1 && (
                <div className="miniaturas">
                  {a.fotos.map((f, i) => (
                    <button type="button" key={f.id} className={i === foto ? "ativa" : ""} onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`}>
                      <img src={f.arquivo} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : <div className="sem-foto grande" aria-hidden="true">Sem foto</div>}
        </div>
        <div>
          <h1>{a.titulo}</h1>
          <p><Selo lista={ESTADOS} valor={a.estado} /></p>
          {a.preco != null && <p className="preco grande">{reais(a.preco)}</p>}
          <p>{a.descricao}</p>
          <dl>
            <dt>Modalidade</dt><dd>{rotulo(MODALIDADES, a.modalidade)}</dd>
            <dt>Quantidade</dt><dd>{a.quantidade}</dd>
            <dt>Categorias</dt><dd>{a.categorias.map((c) => nomes[c]).filter(Boolean).join(", ")}</dd>
            <dt>Encontro na Poli</dt><dd>{a.ponto_encontro}</dd>
            <dt>Anunciante</dt><dd>{a.dono.nome_completo}{estrelas(a.dono.reputacao_media) ? ` ${estrelas(a.dono.reputacao_media)}` : " (sem avaliações)"}</dd>
          </dl>
        </div>
      </div>
      {aviso && <p className="ok" role="status">{aviso}</p>}
      {erro && <p className="erro" role="alert">{erro}</p>}
      {!user && <p><Link to="/login">Entre</Link> para negociar ou denunciar.</p>}
      {dono && <p>Você é o dono deste anúncio. <Link to={`/anuncios/${a.id}/editar`}>Editar</Link></p>}
      {user && !dono && (
        <div className="row">
          {a.estado === "ativo" && !feitos.proposta && (
            <button onClick={() => setPainel("proposta")}>
              {a.modalidade === "emprestimo" ? "Solicitar empréstimo" : "Tenho interesse"}
            </button>
          )}
          {!feitos.denuncia && <button className="sec" onClick={() => setPainel("denuncia")}>Denunciar anúncio</button>}
        </div>
      )}
      {painel === "proposta" && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); enviar("proposta", "/propostas/", { anuncio: a.id, mensagem: msg }, "Solicitação enviada! O anunciante foi notificado."); }}>
          <p>Sugestão de encontro: <b>{a.ponto_encontro}</b></p>
          <label>Mensagem (opcional)<textarea maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} /></label>
          <button>Confirmar proposta</button>
        </form>
      )}
      {painel === "denuncia" && (
        <form className="form" onSubmit={(e) => { e.preventDefault(); enviar("denuncia", "/denuncias/", { anuncio: a.id, ...den }, "Obrigado. Sua denúncia foi enviada para análise da equipe de moderação."); }}>
          <label>Motivo
            <select {...campo(den, setDen, "motivo")}>{MOTIVOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
          </label>
          <label>Detalhamento<textarea required maxLength={500} {...campo(den, setDen, "detalhamento")} /></label>
          <button>Enviar denúncia</button>
        </form>
      )}
    </article>
  );
}

// PRO002: editar, pausar e excluir os próprios anúncios
export function MeusAnuncios() {
  const [dados, setDados] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [erro, setErro] = useState("");
  const carregar = () => api("/anuncios/", { params: { meus: 1, page: pagina } }).then(setDados).catch((x) => setErro(x.message));
  useEffect(() => { carregar(); }, [pagina]);

  const agir = async (caminho, opcoes) => {
    setErro("");
    try {
      await api(caminho, opcoes);
      // apagou o último item de uma página que não é a primeira: volta uma página (senão a API responde 404)
      if (opcoes.method === "DELETE" && dados.results.length === 1 && pagina > 1) setPagina(pagina - 1);
      else carregar();
    } catch (x) { setErro(x.message); }
  };
  return (
    <>
      <div className="linha"><h1>Meus anúncios</h1><Link to="/novo" className="botao">Novo anúncio</Link></div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {dados && dados.results.length === 0 && <p className="vazio">Você ainda não tem anúncios. <Link to="/novo">Criar o primeiro</Link></p>}
      {dados?.results.map((a) => (
        <div className="card linha" key={a.id}>
          <div><Link to={`/anuncios/${a.id}`}><b>{a.titulo}</b></Link> <Selo lista={ESTADOS} valor={a.estado} /></div>
          <div className="row">
            <Link to={`/anuncios/${a.id}/editar`}>Editar</Link>
            {["ativo", "inativo"].includes(a.estado) && (
              <button className="sec" onClick={() => agir(`/anuncios/${a.id}/pausar/`, { method: "POST" })}>
                {a.estado === "ativo" ? "Pausar" : "Reativar"}
              </button>
            )}
            <button className="perigo" onClick={() => window.confirm("Excluir este anúncio?") && agir(`/anuncios/${a.id}/`, { method: "DELETE" })}>Excluir</button>
          </div>
        </div>
      ))}
      <Paginacao dados={dados} pagina={pagina} setPagina={setPagina} />
    </>
  );
}

const ANUNCIO_VAZIO = { titulo: "", descricao: "", modalidade: "venda", preco: "", quantidade: 1, ponto_encontro: "", categorias: [] };

// PRO001 e PRO002: formulário de criação e edição, com envio de até 3 fotos
export function Formulario() {
  const { id } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState(ANUNCIO_VAZIO);
  const [cats, setCats] = useState([]);
  const [fotos, setFotos] = useState([]); // já salvas no servidor
  const [novas, setNovas] = useState([]); // escolhidas agora, ainda não enviadas
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const semPreco = ["troca", "geral"].includes(f.modalidade);

  useEffect(() => {
    api("/categorias/").then(setCats).catch(() => { });
    setErro(""); setNovas([]);
    if (!id) { setF(ANUNCIO_VAZIO); setFotos([]); return; }
    api(`/anuncios/${id}/`).then((a) => {
      setF({
        titulo: a.titulo, descricao: a.descricao, modalidade: a.modalidade, preco: a.preco ?? "",
        quantidade: a.quantidade, ponto_encontro: a.ponto_encontro, categorias: a.categorias,
      });
      setFotos(a.fotos);
    }).catch((x) => setErro(x.message));
  }, [id]);

  const alternar = (c) => setF({ ...f, categorias: f.categorias.includes(c) ? f.categorias.filter((x) => x !== c) : [...f.categorias, c] });
  const escolher = (e) => {
    const arqs = [...e.target.files];
    if (arqs.some((a) => a.size > 5 * 1024 * 1024)) return setErro("Cada foto pode ter no máximo 5 MB.");
    if (fotos.length + arqs.length > 3) return setErro("Cada anúncio aceita no máximo 3 fotos.");
    setErro("");
    setNovas(arqs);
  };
  const removerFoto = async (fid) => {
    try {
      await api(`/anuncios/${id}/fotos/${fid}/`, { method: "DELETE" });
      setFotos(fotos.filter((x) => x.id !== fid));
    } catch (x) {
      setErro(x.message);
    }
  };
  const enviar = async (e) => {
    e.preventDefault();
    if (f.categorias.length === 0) return setErro("Escolha ao menos uma categoria.");
    setErro("");
    setEnviando(true); // evita duplo clique criando o anúncio duas vezes
    let r;
    try {
      const corpo = { ...f, quantidade: Number(f.quantidade), preco: semPreco ? null : f.preco };
      r = await api(id ? `/anuncios/${id}/` : "/anuncios/", { method: id ? "PUT" : "POST", body: corpo });
    } catch (x) {
      setEnviando(false);
      return setErro(x.message);
    }
    try {
      for (const arq of novas) {
        const dados = new FormData();
        dados.append("arquivo", arq);
        await api(`/anuncios/${r.id}/fotos/`, { method: "POST", body: dados });
      }
    } catch (x) {
      window.alert(`O anúncio foi salvo, mas uma foto falhou: ${x.message}`);
      return nav(`/anuncios/${r.id}/editar`);
    }
    nav(`/anuncios/${r.id}`);
  };
  return (
    <form className="card form" onSubmit={enviar}>
      <h2>{id ? "Editar anúncio" : "Novo anúncio"}</h2>
      <label>Título<input required maxLength={150} {...campo(f, setF, "titulo")} /></label>
      <label>Descrição<textarea required maxLength={1000} {...campo(f, setF, "descricao")} /></label>
      <label>Modalidade
        <select {...campo(f, setF, "modalidade")}>{MODALIDADES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
      </label>
      <fieldset>
        <legend>Categorias</legend>
        {cats.map((c) => (
          <label key={c.id} className="inline"><input type="checkbox" checked={f.categorias.includes(c.id)} onChange={() => alternar(c.id)} /> {c.nome}</label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Fotos (até 3, de até 5 MB cada)</legend>
        <div className="fotos">
          {fotos.map((ft) => (
            <div className="foto" key={ft.id}>
              <img src={ft.arquivo} alt="" />
              <button type="button" className="perigo" onClick={() => removerFoto(ft.id)}>Remover</button>
            </div>
          ))}
        </div>
        {fotos.length < 3 && <input type="file" accept="image/*" multiple onChange={escolher} />}
        {novas.length > 0 && <p className="mut">Serão enviadas ao salvar: {novas.map((n) => n.name).join(", ")}</p>}
      </fieldset>
      <label>Preço ou valor da diária (R$)
        <input type="number" step="0.01" min="0" disabled={semPreco} required={!semPreco} {...campo(f, setF, "preco")} />
      </label>
      <label>Quantidade<input type="number" min="1" required {...campo(f, setF, "quantidade")} /></label>
      <label>Ponto de encontro na Poli (local público)<input required maxLength={100} {...campo(f, setF, "ponto_encontro")} /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button disabled={enviando}>{enviando ? "Salvando…" : id ? "Salvar" : "Publicar"}</button>
    </form>
  );
}
