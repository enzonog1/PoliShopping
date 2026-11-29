import { useEffect } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { Avatar, Icone } from "./componentes.jsx";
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

// Ao trocar de página, volta ao topo (senão abrir um anúncio no fim do catálogo mantém a rolagem)
function RolarAoTopo() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const CATEGORIAS_RODAPE = ["Livros e Anotações", "Vestuário e Jalecos", "Calculadoras & Equip.", "Componentes Eletrônicos"];

function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-miolo">
        <div className="rodape-topo">
          <div className="rodape-marca">
            <p className="marca">Poli<span>Shopping</span></p>
            <p>Iniciativa estudantil para promover a economia circular, sustentabilidade e auxílio mútuo entre os alunos, professores e funcionários da Escola Politécnica da USP.</p>
          </div>
          <div className="rodape-colunas">
            <div>
              <h4>Categorias</h4>
              <ul>{CATEGORIAS_RODAPE.map((c) => <li key={c}><Link to={`/?cat=${encodeURIComponent(c)}`}>{c}</Link></li>)}</ul>
            </div>
            <div>
              <h4>Poli-USP</h4>
              <ul><li>Grêmio Politécnico</li><li>Diretoria da Poli</li><li>Butantã Campus</li></ul>
            </div>
          </div>
        </div>
        <div className="rodape-base">
          <span>© {new Date().getFullYear()} PoliShopping. Desenvolvido com orgulho por alunos da Engenharia de Computação.</span>
          <b>Apenas encontros no campus da USP Butantã.</b>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const { user, sair } = useAuth();
  return (
    <>
      <RolarAoTopo />
      <header className="topo">
        <div className="topo-miolo">
          <Link to="/" className="logo" aria-label="PoliShopping, página inicial">
            <span className="logo-icone"><Icone nome="carrinho" tamanho={20} /></span>
            <span>
              <span className="logo-nome">Poli<span>Shopping</span></span>
              <span className="logo-sub">Plataforma comunitária Poli-USP</span>
            </span>
          </Link>
          <nav aria-label="Principal">
            <NavLink to="/" end>Início</NavLink>
            {user && <NavLink to="/novo">Criar Anúncio</NavLink>}
            {user && <NavLink to="/meus">Meus anúncios</NavLink>}
            {user && <NavLink to="/propostas">Propostas</NavLink>}
            {user?.is_moderador && <NavLink to="/moderacao">Moderação</NavLink>}
            {user?.is_moderador && <NavLink to="/dashboard">Admin Dashboard</NavLink>}
          </nav>
          <div className="topo-usuario">
            {user ? (
              <>
                <Link to="/perfil" className="pilula" title="Meu perfil"><i className="ponto" />{user.email.split("@")[0]}</Link>
                <Link to="/perfil" aria-label="Meu perfil"><Avatar nome={user.nome_completo} tamanho={34} /></Link>
                <button type="button" className="link-claro" onClick={sair}>Sair</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="link-claro">Entrar</NavLink>
                <Link to="/cadastro" className="botao amarelo">Cadastrar</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/anuncios/:id" element={<Detalhe />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/verificar" element={<Verificar />} />
          <Route path="/perfil" element={<Privada><Perfil /></Privada>} />
          <Route path="/novo" element={<Privada><Formulario key="novo" /></Privada>} />
          <Route path="/anuncios/:id/editar" element={<Privada><Formulario key="editar" /></Privada>} />
          <Route path="/meus" element={<Privada><MeusAnuncios /></Privada>} />
          <Route path="/propostas" element={<Privada><Propostas /></Privada>} />
          <Route path="/moderacao" element={<Privada moderador><Moderacao /></Privada>} />
          <Route path="/dashboard" element={<Privada moderador><Dashboard /></Privada>} />
          <Route path="*" element={<div className="vazio"><h1>Página não encontrada</h1><Link to="/">Voltar ao catálogo</Link></div>} />
        </Routes>
      </main>
      <Rodape />
    </>
  );
}
