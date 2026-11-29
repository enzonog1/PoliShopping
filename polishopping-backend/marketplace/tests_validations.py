from django.core import mail
from rest_framework.test import APITestCase

from .models import Anuncio, Categoria, Denuncia, Usuario


def novo(nome, nusp, moderador=False):
    return Usuario.objects.create_user(
        username=f"{nome}@usp.br", email=f"{nome}@usp.br", password="senha1234",
        nome_completo=nome, nusp=nusp, is_moderador=moderador)


class ValidacoesTests(APITestCase):
    def setUp(self):
        self.cat = Categoria.objects.create(nome="Livros")
        self.ana, self.beto = novo("ana", 10000001), novo("beto", 10000002)
        self.mod = novo("mod", 10000003, moderador=True)
        self.a = Anuncio.objects.create(dono=self.ana, titulo="Livro", descricao="x", modalidade="venda",
                                        preco=10, quantidade=1, ponto_encontro="Biênio")
        self.a.categorias.add(self.cat)

    def test_email_repetido_com_outra_caixa_e_recusado(self):
        r = self.client.post("/api/auth/registro/", {
            "nome_completo": "Outra Ana", "email": "ANA@usp.br", "nusp": 12345678, "password": "senha1234"})
        self.assertEqual(r.status_code, 400)

    def test_preco_negativo_e_recusado(self):
        self.client.force_authenticate(self.ana)
        r = self.client.post("/api/anuncios/", {
            "titulo": "X", "descricao": "x", "modalidade": "venda", "preco": "-5", "quantidade": 1,
            "ponto_encontro": "Biênio", "categorias": [self.cat.id]}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_filtros_invalidos_nao_geram_erro_500(self):
        r = self.client.get("/api/anuncios/", {"categoria": "abc", "preco_min": "xyz"})
        self.assertEqual(r.status_code, 200)

    def test_proposta_pendente_duplicada_e_recusada(self):
        self.client.force_authenticate(self.beto)
        corpo = {"anuncio": self.a.id, "mensagem": "Oi"}
        self.assertEqual(self.client.post("/api/propostas/", corpo, format="json").status_code, 201)
        self.assertEqual(self.client.post("/api/propostas/", corpo, format="json").status_code, 400)

    def test_nao_pode_denunciar_o_proprio_anuncio(self):
        self.client.force_authenticate(self.ana)
        r = self.client.post("/api/denuncias/", {"anuncio": self.a.id, "motivo": "golpe", "detalhamento": "x"})
        self.assertEqual(r.status_code, 400)

    def test_avaliada_por_mim(self):
        self.client.force_authenticate(self.beto)
        pid = self.client.post("/api/propostas/", {"anuncio": self.a.id}, format="json").data["id"]
        self.client.force_authenticate(self.ana)
        self.client.post(f"/api/propostas/{pid}/aceitar/")
        self.assertFalse(self.client.get(f"/api/propostas/{pid}/").data["avaliada_por_mim"])
        self.client.post(f"/api/propostas/{pid}/avaliar/", {"nota": 5}, format="json")
        self.assertTrue(self.client.get(f"/api/propostas/{pid}/").data["avaliada_por_mim"])
        self.client.force_authenticate(self.beto)
        self.assertFalse(self.client.get(f"/api/propostas/{pid}/").data["avaliada_por_mim"])

    def test_advertir_avisa_o_anunciante_por_email(self):
        d = Denuncia.objects.create(anuncio=self.a, denunciante=self.beto, motivo="golpe", detalhamento="x")
        self.client.force_authenticate(self.mod)
        r = self.client.post("/api/moderacao/", {"denuncia": d.id, "tipo": "advertir", "justificativa": "Cuidado"})
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(mail.outbox[-1].to, ["ana@usp.br"])

    def test_dashboard_filtra_por_modalidade(self):
        Anuncio.objects.create(dono=self.ana, titulo="Troca", descricao="x", modalidade="troca",
                               quantidade=1, ponto_encontro="Biênio").categorias.add(self.cat)
        self.client.force_authenticate(self.mod)
        todos = self.client.get("/api/dashboard/").data["anuncios_por_modalidade"]
        so_troca = self.client.get("/api/dashboard/", {"modalidade": "troca"}).data["anuncios_por_modalidade"]
        self.assertEqual(len(todos), 2)
        self.assertEqual([i["modalidade"] for i in so_troca], ["troca"])
