import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { CodigoInput, Icone, campo, estrelas } from "../componentes.jsx";

export function Login() {
  const { entrar } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      entrar(await api("/auth/login/", { method: "POST", body: f }));
      nav("/");
    } catch (x) {
      setErro(x.message);
      setEnviando(false);
    }
  };
  return (
    <form className="card form auth" onSubmit={enviar}>
      <h2>Entrar</h2>
      <p className="subtitulo">Use o seu e-mail institucional da USP.</p>
      <label>E-mail USP<input type="email" required autoComplete="email" placeholder="seu.nome@usp.br" {...campo(f, setF, "email")} /></label>
      <label>Senha<input type="password" required autoComplete="current-password" {...campo(f, setF, "password")} /></label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="azul-escuro grande" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      <p className="mut centro">Ainda não tem conta? <Link to="/cadastro"><b>Cadastre-se</b></Link></p>
      <p className="mut centro">Recebeu um código por e-mail? <Link to="/verificar"><b>Confirmar e-mail</b></Link></p>
    </form>
  );
}

// CAD001: cadastro e confirmação do e-mail USP (código de 6 dígitos) na mesma tela
export function Cadastro() {
  const { entrar } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ nome_completo: "", email: "", nusp: "", password: "" });
  const [etapa, setEtapa] = useState(1); // 1 = dados, 2 = código enviado
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const emailInvalido = f.email.includes("@") && !/@usp\.br$/i.test(f.email.trim());

  const enviar = async (e) => {
    e.preventDefault();
    setErro(""); setAviso("");
    if (emailInvalido) return;
    setEnviando(true);
    try {
      if (etapa === 1) {
        await api("/auth/registro/", { method: "POST", body: { ...f, email: f.email.trim(), nusp: Number(f.nusp) } });
        setEtapa(2);
        setAviso("Enviamos um código de 6 dígitos para o seu e-mail USP.");
      } else {
        entrar(await api("/auth/verificar/", { method: "POST", body: { email: f.email.trim(), codigo } }));
        nav("/");
      }
    } catch (x) {
      setErro(x.message);
    } finally {
      setEnviando(false);
    }
  };
  const reenviar = async () => {
    setErro("");
    try {
      const r = await api("/auth/reenviar-codigo/", { method: "POST", body: { email: f.email.trim() } });
      setAviso(r.detail);
    } catch (x) {
      setErro(x.message);
    }
  };
  const travado = etapa === 2;
  return (
    <div className="cadastro">
      <div className="cadastro-texto">
        <h1>Exclusivo para a <span>Comunidade USP</span></h1>
        <p>Para garantir a confiabilidade e evitar golpes, o PoliShopping exige autenticação com o seu e-mail institucional <b>@usp.br</b>. Todos os usuários são verificados antes de poderem interagir ou publicar anúncios.</p>
        <ul>
          <li><Icone nome="escudoCheck" tamanho={18} /> Segurança e Verificação via NUSP</li>
          <li><Icone nome="usuarios" tamanho={18} /> Negociações diretas no Campus Butantã</li>
        </ul>
      </div>
      <form className="card form" onSubmit={enviar}>
        <div>
          <h2>Crie sua Conta</h2>
          <p className="subtitulo">Utilize seus dados de estudante / servidor</p>
        </div>
        <label>Nome Completo<input required maxLength={150} autoComplete="name" readOnly={travado} {...campo(f, setF, "nome_completo")} /></label>
        <div>
          <label>E-mail USP (@usp.br)
            <input type="email" required maxLength={100} autoComplete="email" readOnly={travado} className={emailInvalido ? "invalido" : ""} aria-invalid={emailInvalido} {...campo(f, setF, "email")} />
          </label>
          {emailInvalido && <p className="erro-campo" role="alert"><Icone nome="alerta" tamanho={14} /> Apenas e-mails institucionais finalizados em @usp.br são aceitos.</p>}
        </div>
        <div className="duas">
          <label>Número USP (8 dígitos)<input required inputMode="numeric" pattern="[1-9]\d{7}" title="8 dígitos, sem zero à esquerda" readOnly={travado} {...campo(f, setF, "nusp")} /></label>
          <label>Senha<input type="password" required minLength={8} autoComplete="new-password" placeholder="Letras e números" readOnly={travado} {...campo(f, setF, "password")} /></label>
        </div>
        <div className={`verificacao ${travado ? "ativa" : ""}`}>
          <h3>Verificação em Duas Etapas</h3>
          <p>{travado ? aviso || "Digite o código de 6 dígitos que enviamos para o seu e-mail." : "Enviaremos um código de 6 dígitos para o e-mail informado para confirmar que você é o proprietário."}</p>
          <CodigoInput valor={codigo} onChange={setCodigo} desabilitado={!travado} />
          {travado && <button type="button" className="link" onClick={reenviar}>Reenviar código</button>}
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="azul-escuro grande" disabled={enviando || (travado && codigo.length < 6)}>
          {enviando ? "Aguarde…" : travado ? "Validar Código" : "Cadastrar e Validar Código"}
        </button>
        <p className="mut centro">Já possui conta? <Link to="/login"><b>Faça login</b></Link></p>
      </form>
    </div>
  );
}

// CAD001: confirmação do e-mail USP em tela própria (para quem saiu do cadastro no meio)
export function Verificar() {
  const { entrar } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState(params.get("email") ? "Enviamos um código de 6 dígitos para o seu e-mail USP." : "");

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    try {
      entrar(await api("/auth/verificar/", { method: "POST", body: { email: email.trim(), codigo } }));
      nav("/");
    } catch (x) {
      setErro(x.message);
    }
  };
  const reenviar = async () => {
    setErro("");
    try {
      const r = await api("/auth/reenviar-codigo/", { method: "POST", body: { email: email.trim() } });
      setAviso(r.detail);
    } catch (x) {
      setErro(x.message);
    }
  };
  return (
    <form className="card form auth" onSubmit={enviar}>
      <h2>Confirmar e-mail USP</h2>
      {aviso && <p className="ok" role="status">{aviso}</p>}
      <label>E-mail USP<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <div className="verificacao ativa">
        <h3>Código de 6 dígitos</h3>
        <CodigoInput valor={codigo} onChange={setCodigo} />
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="azul-escuro grande" disabled={codigo.length < 6}>Confirmar</button>
      <button type="button" className="link" onClick={reenviar} disabled={!email}>Reenviar código</button>
    </form>
  );
}

// USU001: perfil, reputação e alteração de senha
export function Perfil() {
  const { user, trocarToken } = useAuth();
  const vazio = { senha_atual: "", nova_senha: "", confirmacao: "" };
  const [f, setF] = useState(vazio);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const enviar = async (e) => {
    e.preventDefault();
    setErro("");
    setAviso("");
    if (f.nova_senha !== f.confirmacao) return setErro("A confirmação de senha não confere.");
    try {
      const r = await api("/auth/senha/", { method: "POST", body: f });
      trocarToken(r.token);
      setF(vazio);
      setAviso("Senha atualizada.");
    } catch (x) {
      setErro(x.message);
    }
  };
  return (
    <>
      <h1>Meu perfil</h1>
      <div className="card">
        <dl>
          <dt>Nome</dt><dd>{user.nome_completo}</dd>
          <dt>E-mail USP</dt><dd>{user.email}</dd>
          <dt>NUSP</dt><dd>{user.nusp}</dd>
          <dt>Reputação</dt><dd>{estrelas(user.reputacao_media) || "Sem avaliações ainda"}</dd>
        </dl>
        <p><Link to="/propostas">Ver histórico de negociações</Link></p>
      </div>
      <form className="card form" onSubmit={enviar}>
        <h2>Alterar senha</h2>
        <label>Senha atual<input type="password" required autoComplete="current-password" {...campo(f, setF, "senha_atual")} /></label>
        <label>Nova senha (mínimo 8, com letras e números)<input type="password" required minLength={8} autoComplete="new-password" {...campo(f, setF, "nova_senha")} /></label>
        <label>Confirmação da nova senha<input type="password" required autoComplete="new-password" {...campo(f, setF, "confirmacao")} /></label>
        {aviso && <p className="ok" role="status">{aviso}</p>}
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="azul-escuro">Salvar nova senha</button>
      </form>
    </>
  );
}
