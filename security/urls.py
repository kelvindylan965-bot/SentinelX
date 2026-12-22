from . import csrf, views
from django.urls import path
from . import views
from . import auth_views

urlpatterns = [
    path("alerts/", views.alert_list, name="alert-list"),
    path("alerts/<int:pk>/", views.alert_detail, name="alert-detail"),
    path("events/", views.event_list, name="event-list"),
    path("analytics/", views.analytics_overview, name="analytics-overview"),
    path("csrf-token/", csrf.csrf_token, name="csrf-token"),
path("auth/login/", auth_views.login_view, name="login"),
path("auth/logout/", auth_views.logout_view, name="logout"),
path("auth/me/", auth_views.current_user, name="current-user"),
]