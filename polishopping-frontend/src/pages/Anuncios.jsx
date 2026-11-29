import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import {
  Avatar, Badge, ESTADOS, Icone, MODALIDADES, MOTIVOS, Modal, Paginacao, Selo, campo, estrelas, iconeCategoria,
  idAnuncio, precoTexto, reais, rotulo, useDebounce,
} from "../componentes.jsx";

const FAIXAS = [["", "Faixa de Preço"], ["0-50", "Até R$ 50"], ["50-200", "R$ 50 a R$ 200"], ["200-500", "R$ 200 a R$ 500"], ["500-", "Acima de R$ 500"]];
const faixa = (v) => { const [min, max] = (v || "").split("-"); return { preco_min: min, preco_max: max }; };

function Cartao({ a, nomes }) {
  const cat = nomes[a.categorias[0]];
  return (
    <Link to={`/anuncios/${a.id}`} className="anuncio">
      {a.fotos[0]
        ? <img src={a.fotos[0].arquivo} alt={a.titulo} loading="lazy" />
        : <div className="sem-foto" aria-hidden="true"><Icone nome="carrinho" tamanho={30} /></div>}
      <div className="anuncio-topo"><Badge modalidade={a.modalidade} /><span>{cat}</span></div>
      <h3>{a.titulo}</h3>
      <p className={`preco ${a.preco == null ? "texto" : ""}`}>{precoTexto(a)}</p>
      <div className="anuncio-base">
        <span><Icone nome="usuario" tamanho={13} /> {a.dono.nome_completo}</span>
        <span><Icone nome="pino" tamanho={13} /> {a.ponto_encontro}</span>
      </div>
      {a.estado !== "ativo" && <Selo lista={ESTADOS} valor={a.estado} />}
    </Link>
  );
}

// PRO003: catálogo com busca e filtros
export function Catalogo() {
  const [params] = useSearchParams();
  const vazio = { q: "", categoria: "", modalidade: "", faixa: "" };
  const [cats, setCats] = useState([]);
  const [f, setF] = useState(vazio);
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");
  const fAtraso = useDebounce(f); // busca só depois que a pessoa para de digitar
  const nomes = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c.nome])), [cats]);
  const filtrando = Boolean(f.q || f.categoria || f.modalidade || f.faixa);

  useEffect(() => { api("/categorias/").then(setCats).catch(() => { }); }, []);
  // links do rodapé: /?cat=Nome da categoria
  useEffect(() => {
    const nome = params.get("cat");
    const c = nome && cats.find((x) => x.nome === nome);
    if (c) { setPagina(1); setF((v) => ({ ...v, categoria: String(c.id) })); }
  }, [params, cats]);
  useEffect(() => {
    let vivo = true; // ignora respostas antigas que chegam fora de ordem
    setErro("");
    const { faixa: fx, ...resto } = fAtraso;
    api("/anuncios/", { params: { ...resto, ...faixa(fx), page: pagina } })
      .then((d) => vivo && setDados(d))
      .catch((x) => vivo && setErro(x.message));
    return () => { vivo = false; };
  }, [fAtraso, pagina]);

  const mudar = (k, v) => { setPagina(1); setF((atual) => ({ ...atual, [k]: v })); };
  const alternar = (k, v) => mudar(k, f[k] === v ? "" : v);
  const limpar = () => { setPagina(1); setF(vazio); setBusca(""); };
  const buscar = (e) => { e.preventDefault(); mudar("q", busca.trim()); };

  return (
    <>
      <section className="hero">
        <div className="hero-miolo">
          <h1>O marketplace oficial da <span>Comunidade Politécnica</span></h1>
          <p>Encontre livros de cálculo, jalecos, calculadoras gráficas e componentes para laboratório diretamente com outros alunos da Poli. Economia circular, sustentabilidade e segurança acadêmica.</p>
          <form className="busca" onSubmit={buscar}>
            <Icone nome="busca" tamanho={18} />
            <input type="search" aria-label="Buscar anúncios" placeholder='Buscar por "HP Prime", "Guidorizzi", "Jaleco"...' value={busca} onChange={(e) => setBusca(e.target.value)} />
            <select aria-label="Faixa de preço" value={f.faixa} onChange={(e) => mudar("faixa", e.target.value)}>
              {FAIXAS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
            </select>
            <button className="azul">Buscar</button>
          </form>
        </div>
      </section>

      <div className="pagina">
        <aside className="dica" role="note">
          <span className="dica-icone"><Icone nome="escudo" tamanho={20} /></span>
          <div>
            <h2>Dica de Segurança para Politécnicos</h2>
            <p>Para sua total segurança, sempre realize as trocas e pagamentos <b>presencialmente dentro do campus da USP</b>. Sugerimos locais movimentados e monitorados, como o <b>Saguão do Biênio</b>, o <b>Grêmio Politécnico</b>, ou a vivência de seu prédio de engenharia. Nunca faça depósitos antecipados.</p>
          </div>
        </aside>

        {cats.length > 0 && (
          <section>
            <h2 className="secao">Navegue por Categorias</h2>
            <div className="tiles">
              {cats.map((c) => (
                <button type="button" key={c.id} className={`tile ${f.categoria === String(c.id) ? "ativo" : ""}`} aria-pressed={f.categoria === String(c.id)}
                  onClick={() => alternar("categoria", String(c.id))}>
                  <span className="tile-icone"><Icone nome={iconeCategoria(c.nome)} tamanho={18} /></span>{c.nome}
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="secao">Modalidades de Negócio</h2>
          <div className="modalidades">
            {MODALIDADES.map(([v, r]) => (
              <button type="button" key={v} className={`modalidade ${f.modalidade === v ? "ativo" : ""}`} aria-pressed={f.modalidade === v}
                onClick={() => alternar("modalidade", v)}>
                <b>{r}</b><span>Filtrar apenas anúncios nesta modalidade.</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="secao-linha">
            <h2 className="secao">{filtrando ? "Resultados da busca" : "Anúncios Recentes no Campus"}</h2>
            {dados && <button type="button" className="link" onClick={limpar}>{filtrando ? "Limpar filtros" : `Ver todos os ${dados.count} anúncios`} <Icone nome="setaDir" tamanho={14} /></button>}
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          {dados && dados.results.length === 0 && (
            <div className="vazio">
              <p>Nenhum anúncio foi encontrado com os critérios selecionados.</p>
              <button className="sec" onClick={limpar}>Limpar filtros</button>
            </div>
          )}
          <div className="grade">{dados?.results.map((a) => <Cartao key={a.id} a={a} nomes={nomes} />)}</div>
          <Paginacao dados={dados} pagina={pagina} setPagina={setPagina} />
        </section>
      </div>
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
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let vivo = true;
    setA(null); setErro(""); setAviso(""); setPainel(""); setFeitos({}); setFoto(0);
    api(`/anuncios/${id}/`).then((d) => vivo && setA(d)).catch((x) => vivo && setErro(x.message));
    api("/categorias/").then((cs) => vivo && setNomes(Object.fromEntries(cs.map((c) => [c.id, c.nome])))).catch(() => { });
    return () => { vivo = false; };
  }, [id]);

  const enviar = async (e, tipo, caminho, corpo, ok) => {
    e.preventDefault();
    setErro(""); setAviso(""); setEnviando(true);
    try { await api(caminho, { method: "POST", body: corpo }); setAviso(ok); setPainel(""); setMsg(""); setFeitos((v) => ({ ...v, [tipo]: true })); }
    catch (x) { setErro(x.message); setPainel(""); }
    finally { setEnviando(false); }
  };
  if (!a) return <div className="pagina">{erro ? <p className="erro" role="alert">{erro}</p> : <p className="mut">Carregando…</p>}</div>;
  const dono = user && user.id === a.dono.id;
  const fechar = () => setPainel("");
  return (
    <div className="pagina">
      <Link to="/" className="voltar"><Icone nome="setaEsq" tamanho={15} /> Voltar para a Busca Pública</Link>
      <div className="detalhe-grid">
        <div className="galeria">
          {a.fotos.length > 0
            ? <img className="principal" src={a.fotos[foto]?.arquivo} alt={a.titulo} />
            : <div className="sem-foto grande" aria-hidden="true"><Icone nome="carrinho" tamanho={48} /></div>}
          {a.fotos.length > 1 && (
            <div className="miniaturas">
              {a.fotos.map((f, i) => (
                <button type="button" key={f.id} className={i === foto ? "ativa" : ""} onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`}>
                  <img src={f.arquivo} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="card detalhe">
          <div className="linha"><Badge modalidade={a.modalidade} /><span className="mut">ID Anúncio: {idAnuncio(a.id)}</span></div>
          <h1>{a.titulo}</h1>
          <div className="preco-linha">
            <b>{a.preco != null ? reais(a.preco) : rotulo(MODALIDADES, a.modalidade)}</b>
            <span>Disponível: {a.quantidade} {a.quantidade === 1 ? "unidade" : "unidades"}</span>
          </div>
          <div className="dono">
            <Avatar nome={a.dono.nome_completo} tamanho={38} />
            <div><b>{a.dono.nome_completo}</b><span>{estrelas(a.dono.reputacao_media) ? `Reputação ${estrelas(a.dono.reputacao_media)}` : "Sem avaliações ainda"}</span></div>
          </div>
          <p className="descricao">{a.descricao}</p>
          <dl>
            <dt>Categorias</dt><dd>{a.categorias.map((c) => nomes[c]).filter(Boolean).join(", ")}</dd>
            <dt>Local Sugerido</dt><dd>{a.ponto_encontro}</dd>
            {a.estado !== "ativo" && <><dt>Situação</dt><dd><Selo lista={ESTADOS} valor={a.estado} /></dd></>}
          </dl>
          {aviso && <p className="ok" role="status">{aviso}</p>}
          {erro && <p className="erro" role="alert">{erro}</p>}
          {!user && <p className="mut">Para negociar ou denunciar, <Link to="/login"><b>entre na sua conta</b></Link>.</p>}
          {dono && <Link to={`/anuncios/${a.id}/editar`} className="botao azul-escuro bloco">Editar meu anúncio</Link>}
          {user && !dono && a.estado === "ativo" && !feitos.proposta && (
            <button className="verde grande" onClick={() => setPainel("proposta")}>
              <Icone nome="chat" tamanho={18} /> {a.modalidade === "emprestimo" ? "Solicitar empréstimo" : "Tenho Interesse / Chamar no Chat"}
            </button>
          )}
          {user && !dono && !feitos.denuncia && <button type="button" className="link denunciar" onClick={() => setPainel("denuncia")}>Denunciar anúncio</button>}
        </div>
      </div>

      {painel === "proposta" && (
        <Modal titulo="Confirmar solicitação de negociação" subtitulo="Você está prestes a enviar uma proposta para o anunciante. Revise as informações abaixo antes de confirmar." onFechar={fechar}>
          <form onSubmit={(e) => enviar(e, "proposta", "/propostas/", { anuncio: a.id, mensagem: msg }, "Solicitação enviada! O anunciante foi notificado por e-mail.")}>
            <div className="resumo">
              <div className="resumo-topo"><span className="resumo-icone"><Icone nome="chat" tamanho={16} /></span>
                <div><b>Proposta para o anunciante</b><span>Você vai enviar uma solicitação de negociação para {a.dono.nome_completo}.</span></div></div>
              <dl>
                <dt>Produto</dt><dd>{a.titulo}</dd>
                <dt>Preço sugerido</dt><dd>{a.preco != null ? reais(a.preco) : "A combinar"}</dd>
                <dt>Encontro sugerido</dt><dd>{a.ponto_encontro}</dd>
              </dl>
            </div>
            <label className="rotulo-forte">Mensagem personalizada (opcional)
              <textarea maxLength={500} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Ex.: “Gostaria de conferir o item antes de fechar. Podemos marcar um horário?”" />
            </label>
            <div className="contador"><span>Opcional • limite de 500 caracteres</span><b>{msg.length} / 500</b></div>
            <div className="modal-acoes">
              <button type="button" className="branco" onClick={fechar}>Cancelar</button>
              <button className="verde" disabled={enviando}><Icone nome="enviar" tamanho={16} /> {enviando ? "Enviando…" : "Confirmar e enviar proposta"}</button>
            </div>
          </form>
        </Modal>
      )}
      {painel === "denuncia" && (
        <Modal titulo="Denunciar anúncio" subtitulo="Conte à equipe de moderação o que há de errado. Três denúncias distintas ocultam o anúncio até a análise." onFechar={fechar}>
          <form onSubmit={(e) => enviar(e, "denuncia", "/denuncias/", { anuncio: a.id, ...den }, "Obrigado. Sua denúncia foi enviada para análise da equipe de moderação.")}>
            <label className="rotulo-forte">Motivo
              <select {...campo(den, setDen, "motivo")}>{MOTIVOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
            </label>
            <label className="rotulo-forte">Detalhamento<textarea required maxLength={500} {...campo(den, setDen, "detalhamento")} /></label>
            <div className="modal-acoes">
              <button type="button" className="branco" onClick={fechar}>Cancelar</button>
              <button className="vermelho" disabled={enviando}>{enviando ? "Enviando…" : "Enviar denúncia"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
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
    <div className="pagina">
      <div className="linha"><h1>Meus anúncios</h1><Link to="/novo" className="botao azul-escuro">Novo anúncio</Link></div>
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
    </div>
  );
}

const ANUNCIO_VAZIO = { titulo: "", descricao: "", modalidade: "venda", preco: "", quantidade: 1, ponto_encontro: "", categorias: [] };
const LOCAIS = [
  "Saguão do Prédio do Biênio (Próximo à Seção de Alunos)", "Grêmio Politécnico", "Vão livre da Poli",
  "Biblioteca da Elétrica", "Biblioteca da Mecânica", "Vivência do prédio de Engenharia",
];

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
  const previas = useMemo(() => novas.map((n) => URL.createObjectURL(n)), [novas]);
  useEffect(() => () => previas.forEach((u) => URL.revokeObjectURL(u)), [previas]);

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
    const arqs = [...novas, ...e.target.files];
    e.target.value = "";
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
    <form className="card form formulario" onSubmit={enviar}>
      <div className="form-cabecalho">
        <h1>{id ? "Editar Anúncio" : "Criar Novo Anúncio"}</h1>
        <p className="subtitulo">Anuncie apenas itens reais e de forma justa com outros estudantes da Poli.</p>
      </div>
      <label>Título do Anúncio<input required maxLength={150} placeholder="Ex.: Calculadora HP Prime G2 - Sem marcas de uso" {...campo(f, setF, "titulo")} /></label>
      <label>Descrição Detalhada<textarea required maxLength={1000} placeholder="Conte o estado do item, o que acompanha, para quais matérias serve…" {...campo(f, setF, "descricao")} /></label>
      <div className="duas">
        <label>Modalidade Principal
          <select {...campo(f, setF, "modalidade")}>{MODALIDADES.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select>
        </label>
        <fieldset>
          <legend>Categorias (Múltiplas)</legend>
          <div className="chips">
            {cats.map((c) => {
              const on = f.categorias.includes(c.id);
              return (
                <button type="button" key={c.id} className={`chip ${on ? "on" : ""}`} aria-pressed={on} onClick={() => alternar(c.id)}>
                  {on ? <>{c.nome} <Icone nome="x" tamanho={12} /></> : <>+ {c.nome}</>}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
      <div className="duas">
        <label>{f.modalidade === "emprestimo" ? "Valor da diária (R$)" : "Valor (R$)"}
          <span className="prefixo"><i>R$</i><input type="number" step="0.01" min="0" disabled={semPreco} required={!semPreco} placeholder={semPreco ? "Não se aplica" : "0,00"} {...campo(f, setF, "preco")} /></span>
        </label>
        <label>Quantidade Disponível<input type="number" min="1" required {...campo(f, setF, "quantidade")} /></label>
      </div>
      <fieldset>
        <legend>Fotos do Item (Até 3, de até 5 MB cada)</legend>
        <div className="fotos-linha">
          {fotos.map((ft) => (
            <div className="foto" key={ft.id}>
              <img src={ft.arquivo} alt="" />
              <button type="button" aria-label="Remover foto" onClick={() => removerFoto(ft.id)}><Icone nome="x" tamanho={12} /></button>
            </div>
          ))}
          {previas.map((u, i) => (
            <div className="foto" key={u}>
              <img src={u} alt="" />
              <button type="button" aria-label="Descartar foto" onClick={() => setNovas(novas.filter((_, j) => j !== i))}><Icone nome="x" tamanho={12} /></button>
            </div>
          ))}
          {fotos.length + novas.length < 3 && (
            <label className="upload">
              <Icone nome="mais" tamanho={20} /><span>Upload</span>
              <input type="file" accept="image/*" multiple onChange={escolher} />
            </label>
          )}
        </div>
      </fieldset>
      <label>Local de Encontro Sugerido (no Campus da Poli)
        <input required maxLength={100} list="locais" placeholder="Escolha ou digite um local" {...campo(f, setF, "ponto_encontro")} />
        <datalist id="locais">{LOCAIS.map((l) => <option key={l} value={l} />)}</datalist>
        <small>Escolha locais conhecidos para facilitar o encontro presencial seguro.</small>
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="form-acoes">
        <button type="button" className="branco" onClick={() => nav(-1)}>Cancelar</button>
        <button className="azul-escuro" disabled={enviando}>{enviando ? "Salvando…" : id ? "Salvar Anúncio" : "Publicar Anúncio"}</button>
      </div>
    </form>
  );
}
