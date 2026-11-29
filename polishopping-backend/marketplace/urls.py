from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("marketplace.urls")),
]
# Fotos no disco local: static() só funciona com DEBUG ligado, então em produção servimos /media/ explicitamente.
# Com Cloudinary (CLOUDINARY_URL) as fotos têm URL própria e esta rota não é usada.
urlpatterns += [re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT})]
