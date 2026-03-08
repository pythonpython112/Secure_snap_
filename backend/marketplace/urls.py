from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    PhotoViewSet, LicenseViewSet, AdminStatsView, TodaySalesView, 
    AdminAssetViewSet, CheckoutView, VerifyPaymentView, CreatorPortfolioView, ReviewViewSet,
    ExchangeRatesView, ConvertPriceView, UpdateExchangeRatesView, RazorpayWebhookView, CartViewSet
)

router = DefaultRouter()
router.register(r'photos', PhotoViewSet)
router.register(r'licenses', LicenseViewSet)
router.register(r'admin-assets', AdminAssetViewSet, basename='admin-assets')
router.register(r'reviews', ReviewViewSet)
router.register(r'cart', CartViewSet, basename='cart')

urlpatterns = [
    path('', include(router.urls)),
    path('admin-stats/', AdminStatsView.as_view(), name='admin-stats'),
    path('today-sales/', TodaySalesView.as_view(), name='today-sales'),
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('verify-payment/', VerifyPaymentView.as_view(), name='verify-payment'),
    path('razorpay-webhook/', RazorpayWebhookView.as_view(), name='razorpay-webhook'),
    path('portfolio/<str:username>/', CreatorPortfolioView.as_view(), name='creator-portfolio'),
    path('exchange-rates/', ExchangeRatesView.as_view(), name='exchange-rates'),
    path('convert-price/', ConvertPriceView.as_view(), name='convert-price'),
    path('update-rates/', UpdateExchangeRatesView.as_view(), name='update-rates'),
]




