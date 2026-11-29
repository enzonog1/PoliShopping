from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("marketplace.urls")),
]

# Só quando as fotos ficam no disco do servidor (desenvolvimento ou disco persistente do Render).
# Com Cloudinary as fotos são servidas por eles e essa rota nem existe.
if not settings.USAR_CLOUDINARY:
    urlpatterns.append(re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}))
