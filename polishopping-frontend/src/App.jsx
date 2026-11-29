import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api.js";
import { useAuth } from "./auth.jsx";
import { Icone, iniciais } from "./componentes.jsx";
import { Cadastro, Login, Perfil, Verificar } from "./pages/Auth.jsx";
import { Catalogo, Detalhe, Formulario, MeusAnuncios } from "./pages/Anuncios.jsx";
import Propostas from "./pages/Propostas.jsx";
import { Dashboard, Moderacao } from "./pages/Admin.jsx";

function Privada({ children, moderador }) {
  const { user, carregando } = useAuth();
  if (carregando) return <p className="mut">Carregando…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (moderador && !user.is_moderador) return <p className="erro" role="alert">Acesso restrito a moderadores.</p>;
  return children;
}

const Pagina = ({ children }) => <div className="miolo">{children}</div>;

function Rodape() {
  const [cats, setCats] = useState([]);
  useEffect(() => { api("/categorias/").then(setCats).catch(() => { }); }, []);
  return (
    <footer className="rodape">
      <div className="miolo">
        <div className="rodape-grade">
          <div>
            <p className="marca">Poli<span>Shopping</span></p>
            <p className="rodape-texto">Iniciativa estudantil para promover a economia circular, sustentabilidade e auxílio mútuo entre os alunos, professores e funcionários da Escola Politécnica da USP.</p>
          </div>
          <div className="rodape-cols">
            <div>
              <h4>Categorias</h4>
              {cats.slice(0, 5).map((c) => <Link key={c.id} to={`/?categoria=${c.id}`}>{c.nome}</Link>)}
            </div>
            <div>
              <h4>Poli-USP</h4>
              <span>Grêmio Politécnico</span><span>Diretoria da Poli</span><span>Butantã Campus</span>
            </div>
          </div>
        </div>
        <div className="rodape-base">
          <span>© {new Date().getFullYear()} PoliShopping. Desenvolvido com orgulho por alunos da Engenharia.</span>
          <strong>Apenas encontros no campus da USP Butantã.</strong>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const { user, sair } = useAuth();
  return (
    <div className="app">
      <header className="topo">
        <nav className="miolo" aria-label="Principal">
          <Link to="/" className="logo">
            <span className="logo-marca"><Icone nome="carrinho" tamanho={20} /></span>
            <span><span className="marca">Poli<span>Shopping</span></span><small>Plataforma comunitária Poli-USP</small></span>
          </Link>
          <div className="menu">
            <NavLink to="/" end>Início</NavLink>
            {user && (
              <>
                <NavLink to="/novo">Criar Anúncio</NavLink>
                <NavLink to="/meus">Meus Anúncios</NavLink>
                <NavLink to="/propostas">Propostas</NavLink>
              </>
            )}
            {user?.is_moderador && (
              <>
                <NavLink to="/moderacao">Moderação</NavLink>
                <NavLink to="/dashboard">Admin Dashboard</NavLink>
              </>
            )}
          </div>
          <div className="conta">
            {user ? (
              <>
                <Link to="/perfil" className="pilula" title="Meu perfil"><i className="ponto" />{user.nome_completo.split(" ")[0]}</Link>
                <span className="avatar" aria-hidden="true">{iniciais(user.nome_completo)}</span>
                <button type="button" className="sair" onClick={sair}>Sair</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="entrar">Entrar</NavLink>
                <Link to="/cadastro" className="botao amarelo">Cadastrar</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/anuncios/:id" element={<Pagina><Detalhe /></Pagina>} />
          <Route path="/login" element={<Pagina><Login /></Pagina>} />
          <Route path="/cadastro" element={<Pagina><Cadastro /></Pagina>} />
          <Route path="/verificar" element={<Pagina><Verificar /></Pagina>} />
          <Route path="/perfil" element={<Pagina><Privada><Perfil /></Privada></Pagina>} />
          <Route path="/novo" element={<Pagina><Privada><Formulario key="novo" /></Privada></Pagina>} />
          <Route path="/anuncios/:id/editar" element={<Pagina><Privada><Formulario key="editar" /></Privada></Pagina>} />
          <Route path="/meus" element={<Pagina><Privada><MeusAnuncios /></Privada></Pagina>} />
          <Route path="/propostas" element={<Pagina><Privada><Propostas /></Privada></Pagina>} />
          <Route path="/moderacao" element={<Pagina><Privada moderador><Moderacao /></Privada></Pagina>} />
          <Route path="/dashboard" element={<Pagina><Privada moderador><Dashboard /></Privada></Pagina>} />
          <Route path="*" element={<Pagina><div className="vazio"><h1>Página não encontrada</h1><Link to="/">Voltar ao catálogo</Link></div></Pagina>} />
        </Routes>
      </main>
      <Rodape />
    </div>
  );
}
