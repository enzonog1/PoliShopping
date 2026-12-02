# PoliShopping

Marketplace da comunidade da Escola Politécnica da USP. Quem tem e-mail `@usp.br` pode anunciar itens (venda, empréstimo/aluguel, troca ou anúncio geral), receber propostas, combinar o encontro no campus e avaliar a outra parte. Moderadores tratam denúncias e acompanham um painel de métricas.

## Funcionalidades

- Cadastro restrito a `@usp.br`, com código de 6 dígitos enviado por e-mail
- Catálogo com busca e filtros por categoria, modalidade e preço
- Anúncios com até 3 fotos (5 MB cada), que o dono pode editar, pausar e excluir
- Propostas com aceite ou recusa; o contato é liberado após o aceite
- Avaliações de 1 a 5 e reputação calculada pela média
- Denúncias (3 ocultam o anúncio) e fila de moderação
- Dashboard por categoria, modalidade e mês, com exportação em CSV

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | React 18, React Router 6, Vite 5 |
| Back-end | Django 5, Django REST Framework, autenticação por token |
| Banco | SQLite (local), PostgreSQL (produção) |
| Publicação | Render, Gunicorn, WhiteNoise, Cloudinary (fotos), Brevo (e-mail) |

## Arquitetura

```mermaid
flowchart LR
  N[React no navegador] -- HTTP + JSON --> A[API Django REST]
  A --> B[(SQLite / PostgreSQL)]
  A --> F[Fotos: media/ ou Cloudinary]
  A --> M[E-mail: terminal, SMTP ou Brevo]
```

## Estrutura

```
.
├── polishopping-backend/
│   ├── marketplace/          # app principal
│   │   ├── models.py         # tabelas
│   │   ├── serializers.py    # JSON e validações
│   │   ├── views.py          # regras e permissões
│   │   ├── urls.py           # rotas da API
│   │   ├── migrations/
│   │   └── tests*.py
│   ├── polishopping/         # configurações do projeto Django
│   ├── popular.py            # dados de exemplo
│   └── build.sh              # build no Render
├── polishopping-frontend/
│   └── src/
│       ├── pages/            # telas
│       ├── api.js            # comunicação com a API
│       ├── auth.jsx          # sessão do usuário
│       └── componentes.jsx   # componentes reutilizados
└── render.yaml               # infraestrutura no Render
```

## Como rodar localmente

Requisitos: Python 3.10 ou superior e Node.js 18 ou superior.

### Back-end

```bash
cd polishopping-backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate         # cria as tabelas e as categorias padrão
python manage.py createsuperuser
python manage.py runserver       # http://localhost:8000/api/
```

Sem configuração de e-mail, o código de verificação aparece no terminal do servidor.

### Front-end

Em outro terminal:

```bash
cd polishopping-frontend
npm install
npm run dev                      # http://localhost:5173
```

### Dados de exemplo (opcional, só em desenvolvimento)

Dentro de `polishopping-backend`:

```bash
python manage.py shell < popular.py                  # Linux/macOS
Get-Content popular.py | python manage.py shell      # Windows (PowerShell)
```

A senha das contas criadas pode ser definida na variável `SENHA_PADRAO`; o valor padrão está em `popular.py`.

### Moderadores

Acesse `http://localhost:8000/admin/` com o superusuário e marque `is_moderador` no usuário desejado.

### Testes

```bash
cd polishopping-backend
python manage.py test
```

## Modelo de dados

| Entidade | Descrição |
|---|---|
| `Usuario` | Conta USP (nome, e-mail, NUSP, papel de moderador) |
| `Categoria` | Categorias dos anúncios (relação N:N) |
| `Anuncio` / `FotoAnuncio` | Item anunciado e suas fotos |
| `Proposta` | Interesse de um usuário em um anúncio |
| `Avaliacao` | Nota e comentário após a negociação |
| `Denuncia` / `AcaoModeracao` | Denúncia e decisão do moderador |

Estados de um anúncio: `ativo`, `inativo`, `em_negociacao`, `concluido`, `pendente_moderacao` e `removido`. O público vê apenas os ativos.

## API

Prefixo `/api`. Nas rotas protegidas, envie `Authorization: Token <token>`.

| Método e rota | Função |
|---|---|
| `POST /auth/registro/` | Cadastro |
| `POST /auth/verificar/`, `/auth/reenviar-codigo/` | Confirmação do e-mail |
| `POST /auth/login/` | Login |
| `GET /auth/eu/`, `POST /auth/senha/` | Perfil e troca de senha |
| `GET /categorias/` | Categorias |
| `GET /anuncios/?q=&categoria=&modalidade=&preco_min=&preco_max=` | Catálogo |
| `POST /anuncios/`, `PUT/PATCH/DELETE /anuncios/{id}/` | Gestão de anúncios |
| `POST /anuncios/{id}/pausar/` | Pausar ou reativar |
| `POST /anuncios/{id}/fotos/`, `DELETE /anuncios/{id}/fotos/{foto_id}/` | Fotos |
| `GET/POST /propostas/` | Listar e enviar propostas |
| `POST /propostas/{id}/aceitar/`, `/recusar/`, `/avaliar/` | Negociação |
| `GET/POST /denuncias/` | Denúncias |
| `GET/POST /moderacao/` | Ações de moderação (moderador) |
| `GET /dashboard/?inicio=&fim=&categoria=&modalidade=` | Métricas (moderador) |

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `SECRET_KEY` | Obrigatória em produção |
| `DEBUG` | `1` ou `0`; no Render o padrão é `0` |
| `DATABASE_URL` | Banco de produção |
| `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` | Endereços permitidos, separados por vírgula |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Armazenamento de fotos |
| `MEDIA_ROOT` | Pasta das fotos quando não se usa Cloudinary |
| `BREVO_API_KEY` ou `EMAIL_HOST` (e demais `EMAIL_*`) | Envio de e-mail |
| `DEFAULT_FROM_EMAIL` | Remetente |
| `DJANGO_SUPERUSER_*` | Superusuário criado no build |
| `VITE_API_URL` (front-end) | Endereço da API, terminando em `/api` |

## Publicação no Render

Está, atualmente, em execução no render. Para acessar:
https://polishopping-site.onrender.com/
