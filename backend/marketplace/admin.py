from django.contrib import admin
from .models import Photo, Order, OrderItem, License, Review, PhotoImpression, EmailLog, ExchangeRate, CartItem

@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'price', 'sales_count', 'views_count', 'created_at']
    search_fields = ['title', 'description', 'author__username']
    list_filter = ['is_encrypted', 'is_archived', 'created_at']

@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ['user', 'photo', 'license_type', 'created_at']
    search_fields = ['user__username', 'user__email', 'photo__title']
    list_filter = ['license_type', 'created_at']
    readonly_fields = ['created_at']

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'total_amount', 'payment_status', 'order_status', 'created_at']
    search_fields = ['user__username', 'transaction_id']
    list_filter = ['payment_status', 'order_status', 'created_at']

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['order', 'photo', 'license_type', 'price']
    search_fields = ['order__id', 'photo__title']

@admin.register(License)
class LicenseAdmin(admin.ModelAdmin):
    list_display = ['photo', 'buyer', 'license_type', 'purchase_price', 'purchased_at']
    search_fields = ['buyer__username', 'photo__title', 'verification_token']
    list_filter = ['license_type', 'purchased_at']

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['photo', 'user', 'rating', 'created_at']
    search_fields = ['photo__title', 'user__username', 'comment']
    list_filter = ['rating', 'created_at']

@admin.register(PhotoImpression)
class PhotoImpressionAdmin(admin.ModelAdmin):
    list_display = ['photo', 'user', 'timestamp']
    search_fields = ['photo__title', 'user__username']
    list_filter = ['timestamp']

@admin.register(EmailLog)
class EmailLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'email_type', 'order_id', 'status', 'sent_at']
    search_fields = ['user__username', 'user__email', 'order_id']
    list_filter = ['email_type', 'status', 'sent_at']

@admin.register(ExchangeRate)
class ExchangeRateAdmin(admin.ModelAdmin):
    list_display = ['currency', 'rate_to_inr', 'last_updated']
    list_filter = ['currency', 'last_updated']
