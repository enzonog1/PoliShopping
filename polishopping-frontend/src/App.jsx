import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import { estrelas } from "./componentes.jsx";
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

export default function App() {
  const { user, sair } = useAuth();
  return (
    <>
      <header className="topo">
        <nav aria-label="Principal">
          <Link to="/" className="logo"><span className="logo-marca" aria-hidden="true">P</span>PoliShopping</Link>
          <NavLink to="/" end>Catálogo</NavLink>
          {user && (
            <>
              <NavLink to="/meus">Meus anúncios</NavLink>
              <NavLink to="/propostas">Propostas</NavLink>
            </>
          )}
          {user?.is_moderador && (
            <>
              <NavLink to="/moderacao">Moderação</NavLink>
              <NavLink to="/dashboard">Dashboard</NavLink>
            </>
          )}
          <span className="espaco" />
          {user ? (
            <>
              <Link to="/novo" className="botao">Anunciar</Link>
              <NavLink to="/perfil">{user.nome_completo}{estrelas(user.reputacao_media) ? ` ${estrelas(user.reputacao_media)}` : ""}</NavLink>
              <button type="button" className="sec" onClick={sair}>Sair</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <Link to="/cadastro" className="botao">Cadastrar</Link>
            </>
          )}
        </nav>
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
      <footer className="rodape">PoliShopping · marketplace da comunidade da Escola Politécnica da USP</footer>
    </>
  );
}
