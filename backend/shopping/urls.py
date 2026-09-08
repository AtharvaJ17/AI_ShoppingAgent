from django.urls import path
from . import views

urlpatterns = [
    path("api/shopping/chat/", views.chat, name="shopping-chat"),
    path("api/shopping/chat/image/", views.chat_image, name="shopping-chat-image"),
]
