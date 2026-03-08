from django.urls import path
from .views import SignupView, VerifyOTPView, MeView, CustomTokenObtainPairView, UpgradeToCreatorView, ToggleMFAView, MFAVerifyView

from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('signup/', SignupView.as_view(), name='signup'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('upgrade-to-creator/', UpgradeToCreatorView.as_view(), name='upgrade-to-creator'),
    path('toggle-mfa/', ToggleMFAView.as_view(), name='toggle-mfa'),
    path('mfa-verify/', MFAVerifyView.as_view(), name='mfa-verify'),

    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', MeView.as_view(), name='me'),
]


