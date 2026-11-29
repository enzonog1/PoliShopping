#!/usr/bin/env bash
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --noinput
python manage.py migrate

# Superusuário: só é criado se as variáveis DJANGO_SUPERUSER_USERNAME, _EMAIL, _PASSWORD,
# _NOME_COMPLETO e _NUSP estiverem definidas. Se ele já existir, o erro é ignorado.
python manage.py createsuperuser --noinput || true

# Dados de exemplo (usuários com senha conhecida): só com POPULAR_DADOS=1, nunca por padrão em produção.
if [ "${POPULAR_DADOS:-0}" = "1" ]; then
  python manage.py shell <popular.py
fi
