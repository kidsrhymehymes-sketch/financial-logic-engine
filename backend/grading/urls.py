from django.urls import path
from .views import SubmitProjectView

urlpatterns = [
    path('submit/', SubmitProjectView.as_view()),
]