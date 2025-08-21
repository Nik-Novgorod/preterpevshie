# persons/urls.py
from django.urls import path
from . import views  # Импортируем views из текущего приложения

urlpatterns = [
    path('person/<int:person_id>/', views.card_detail, name='person_detail'), 
    path('persons/', views.person_list, name='person-list'),  # Список всех записей
    path('persons/<int:id>/', views.person_detail, name='person-detail'),  # Конкретная запись
    path('card/<int:card_id>/', views.card_detail, name='card_detail'),
]
from django.http import JsonResponse

def test_view(request):
    return JsonResponse({"test": "OK", "field": "full_name"})