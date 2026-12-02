import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env_lista(nome):
    return [x.strip() for x in os.environ.get(nome, "").split(",") if x.strip()]


# No Render a variável RENDER existe sozinha: lá o padrão é produção (DEBUG desligado).
DEBUG = os.environ.get("DEBUG", "0" if os.environ.get("RENDER") else "1") == "1"

SECRET_KEY = os.environ.get("SECRET_KEY", "dev-troque-em-producao" if DEBUG else "")
if not SECRET_KEY:
    raise ImproperlyConfigured("Defina a variável de ambiente SECRET_KEY.")

ALLOWED_HOSTS = ["localhost", "127.0.0.1"] + env_lista("ALLOWED_HOSTS")
if os.environ.get("RENDER_EXTERNAL_HOSTNAME"):
    ALLOWED_HOSTS.append(os.environ["RENDER_EXTERNAL_HOSTNAME"])

INSTALLED_APPS = [
    "django.contrib.admin", "django.contrib.auth", "django.contrib.contenttypes",
    "django.contrib.sessions", "django.contrib.messages", "django.contrib.staticfiles",
    "rest_framework", "rest_framework.authtoken", "corsheaders",
    "marketplace",
]
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",   # serve os arquivos estáticos (admin) em produção
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
ROOT_URLCONF = "polishopping.urls"
WSGI_APPLICATION = "polishopping.wsgi.application"
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [], "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]

# Local: SQLite. Em produção, o Render injeta DATABASE_URL (PostgreSQL).
DATABASES = {"default": dj_database_url.config(
    default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}", conn_max_age=600)}

AUTH_USER_MODEL = "marketplace.Usuario"
LANGUAGE_CODE = "pt-br"
TIME_ZONE = "America/Sao_Paulo"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ---------- Fotos dos anúncios ----------
# O disco do plano gratuito do Render é apagado a cada deploy/reinício, então há 3 modos:
#  1) CLOUDINARY_CLOUD_NAME definido  -> fotos no Cloudinary (grátis, persistente; recomendado no plano gratuito)
#  2) MEDIA_ROOT apontando para um Disco Persistente do Render (só em plano pago)
#  3) nada definido                   -> pasta media/ local (desenvolvimento)
USAR_CLOUDINARY = bool(os.environ.get("CLOUDINARY_CLOUD_NAME"))
MEDIA_URL = "media/"
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", BASE_DIR / "media"))
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}
if USAR_CLOUDINARY:
    INSTALLED_APPS += ["cloudinary_storage", "cloudinary"]
    CLOUDINARY_STORAGE = {
        "CLOUD_NAME": os.environ["CLOUDINARY_CLOUD_NAME"],
        "API_KEY": os.environ["CLOUDINARY_API_KEY"],
        "API_SECRET": os.environ["CLOUDINARY_API_SECRET"],
    }
    STORAGES["default"] = {"BACKEND": "cloudinary_storage.storage.MediaCloudinaryStorage"}

# Atrás do proxy do Render: sem isso o Django acha que a requisição é http e gera URLs de foto http:// (conteúdo misto).
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
CSRF_TRUSTED_ORIGINS = env_lista("CSRF_TRUSTED_ORIGINS")

# ---------- E-mail ----------
# O plano gratuito do Render BLOQUEIA SMTP (portas 25, 465 e 587), então em produção use a API HTTP do Brevo.
#  1) BREVO_API_KEY definida -> envia pela API do Brevo (funciona no plano gratuito)
#  2) EMAIL_HOST definido    -> SMTP comum (desenvolvimento, ou Render pago)
#  3) nada definido          -> os e-mails (inclusive o código de verificação) aparecem no terminal/log
if os.environ.get("BREVO_API_KEY"):
    INSTALLED_APPS += ["anymail"]
    EMAIL_BACKEND = "anymail.backends.brevo.EmailBackend"
    ANYMAIL = {"BREVO_API_KEY": os.environ["BREVO_API_KEY"]}
elif os.environ.get("EMAIL_HOST"):
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST = os.environ["EMAIL_HOST"]
    EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
    EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
    EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
    EMAIL_USE_TLS = os.environ.get("EMAIL_USE_TLS", "1") == "1"
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
# Com o Brevo, este endereço precisa ser um remetente verificado no painel deles.
DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "PoliShopping <nao-responda@polishopping.local>")

# React em desenvolvimento (Vite usa 5173, create-react-app usa 3000) + endereço do front em produção
CORS_ALLOWED_ORIGINS = ["http://localhost:5173", "http://localhost:3000"] + env_lista("CORS_ALLOWED_ORIGINS")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.TokenAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticatedOrReadOnly"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 12,
    "DEFAULT_THROTTLE_RATES": {
        "verificacao": "20/hour",   # freia tentativas de adivinhar o código
        "login": "10/minute",       # freia tentativas de adivinhar a senha
        "registro": "10/hour",      # evita disparo em massa de e-mails de código
    },
}
# Mostra os erros 500 (com traceback) nos logs do Render; sem isso o Django os esconde com DEBUG desligado.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": "INFO"},
    "loggers": {"django.request": {"handlers": ["console"], "level": "ERROR", "propagate": False}},
}
