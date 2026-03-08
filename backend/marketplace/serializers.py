from rest_framework import serializers
from .models import Photo, License, Review, Order, OrderItem, CartItem
from django.contrib.auth import get_user_model
from .currency_utils import get_price_in_all_currencies

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'is_photographer']

class ReviewSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = Review
        fields = ['id', 'photo', 'user', 'rating', 'comment', 'created_at']

class PhotoSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    
    # Use actual methods to return either the file URL or the external URL
    thumbnail = serializers.SerializerMethodField()
    preview = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField() # Frontend compatibility alias
    reviews = ReviewSerializer(many=True, read_only=True)
    avg_rating = serializers.SerializerMethodField()
    prices = serializers.SerializerMethodField()

    class Meta:
        model = Photo
        fields = [
            'id', 'title', 'description', 'author', 
            'preview', 'thumbnail', 'image', 'original_file', 'price', 'prices',
            'resolution', 'format', 'views_count', 'sales_count',
            'category', 'tags',
            'created_at', 'is_encrypted', 'reviews', 'avg_rating'
        ]
        extra_kwargs = {
            'original_file': {'write_only': True}
        }

    def get_avg_rating(self, obj):
        reviews = obj.reviews.all()
        if not reviews:
            return 0
        total = sum([r.rating for r in reviews])
        return round(total / len(reviews), 1)
    
    def get_prices(self, obj):
        """Return prices in all supported currencies"""
        return get_price_in_all_currencies(obj.price)

    def get_thumbnail(self, obj):
        request = self.context.get('request')
        url = None
        if obj.thumbnail:
            url = obj.thumbnail.url
        elif obj.thumbnail_url:
            return obj.thumbnail_url
        
        # Security: DO NOT fallback to original_file.url if thumbnail is missing
        # Instead, we return None or a placeholder to protect the asset
        if url and request:
            return request.build_absolute_uri(url)
        return url

    def get_preview(self, obj):
        request = self.context.get('request')
        url = None
        if obj.preview_file:
            url = obj.preview_file.url
        elif obj.preview_url:
            return obj.preview_url
            
        # Security: DO NOT fallback to original_file.url to prevent image theft
        if url and request:
            return request.build_absolute_uri(url)
        return url

    def get_image(self, obj):
        """Standard field for generic UI components, always safe/watermarked"""
        return self.get_thumbnail(obj) or self.get_preview(obj)


class CartItemSerializer(serializers.ModelSerializer):
    photo = PhotoSerializer(read_only=True)
    photo_id = serializers.UUIDField(write_only=True)
    
    class Meta:
        model = CartItem
        fields = ['id', 'photo', 'photo_id', 'license_type', 'created_at']
        read_only_fields = ['id', 'created_at']


class OrderItemSerializer(serializers.ModelSerializer):
    photo = PhotoSerializer(read_only=True)
    class Meta:
        model = OrderItem
        fields = ['id', 'photo', 'license_type', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    class Meta:
        model = Order
        fields = ['id', 'user', 'total_amount', 'payment_status', 'order_status', 'transaction_id', 'items', 'created_at']

class LicenseSerializer(serializers.ModelSerializer):
    photo = PhotoSerializer(read_only=True)
    class Meta:
        model = License
        fields = ['id', 'photo', 'buyer', 'order', 'license_type', 'purchase_price', 'verification_token', 'signed_url_expiry', 'purchased_at']

