from django.db import migrations

CATEGORIAS = [
    "Livros e Anotações",
    "Vestuário e Jalecos",
    "Calculadoras & Equip.",
    "Componentes Eletrônicos",
    "Moradia / Vagas",
]


def criar(apps, schema_editor):
    Categoria = apps.get_model("marketplace", "Categoria")
    for nome in CATEGORIAS:
        Categoria.objects.get_or_create(nome=nome)


class Migration(migrations.Migration):
    dependencies = [("marketplace", "0001_initial")]
    operations = [migrations.RunPython(criar, migrations.RunPython.noop)]
