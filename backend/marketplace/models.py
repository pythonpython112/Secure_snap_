from django.db import models
from django.conf import settings
import uuid
import secrets

class Photo(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='photos')
    
    category = models.CharField(max_length=100, blank=True, null=True)
    tags = models.CharField(max_length=500, blank=True, null=True, help_text="Comma separated tags")

    
    # Files (Local Storage)
    original_file = models.ImageField(upload_to='photos/originals/%Y/%m/%d/', null=True, blank=True)
    preview_file = models.ImageField(upload_to='photos/previews/%Y/%m/%d/', null=True, blank=True)
    thumbnail = models.ImageField(upload_to='photos/thumbnails/%Y/%m/%d/', null=True, blank=True)
    
    # External Assets (for seeding/demo)
    thumbnail_url = models.URLField(max_length=500, null=True, blank=True)
    preview_url = models.URLField(max_length=500, null=True, blank=True)

    
    # Metadata
    price = models.DecimalField(max_digits=20, decimal_places=2)
    resolution = models.CharField(max_length=50, blank=True)
    format = models.CharField(max_length=10, blank=True)
    
    # Security/Licensing
    is_encrypted = models.BooleanField(default=False)
    encryption_key_id = models.CharField(max_length=255, blank=True)
    digital_signature = models.TextField(blank=True)
    is_archived = models.BooleanField(default=False)
    
    # Stats
    views_count = models.PositiveIntegerField(default=0)
    sales_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        is_new = self._state.adding
        super().save(*args, **kwargs)

        if self.original_file and (is_new or 'original_file' in kwargs.get('update_fields', [])):
            from .utils import apply_watermark, create_thumbnail
            import os
            
            name = os.path.basename(self.original_file.name)
            
            # Generate Watermarked Preview
            if not self.preview_file:
                watermarked_content = apply_watermark(self.original_file)
                self.preview_file.save(f"watermarked_{name}", watermarked_content, save=False)
            
            # Generate Thumbnail
            if not self.thumbnail:
                thumb_content = create_thumbnail(self.original_file)
                self.thumbnail.save(f"thumb_{name}", thumb_content, save=False)
            
            # Save again to store the new file paths (without triggering this block again)
            super().save(update_fields=['preview_file', 'thumbnail'])

    def __str__(self):
        return self.title


class CartItem(models.Model):
    """
    Server-side cart with strict user isolation.
    Each cart item belongs to exactly one user.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart_items')
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE)
    license_type = models.CharField(max_length=50, default='standard')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'photo', 'license_type')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username}'s cart: {self.photo.title} ({self.license_type})"


class Order(models.Model):
    PAYMENT_STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('success', 'Success'),
        ('failed', 'Failed'),
    )
    ORDER_STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    order_status = models.CharField(max_length=20, choices=ORDER_STATUS_CHOICES, default='pending')
    transaction_id = models.CharField(max_length=255, blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Order {self.id} - {self.user.username}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE)
    license_type = models.CharField(max_length=50, default='standard')
    price = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.photo.title} in {self.order.id}"


class License(models.Model):
    LICENSE_TYPES = (
        ('standard', 'Standard Professional'),
        ('extended', 'Extended Enterprise'),
        ('exclusive', 'Exclusive Buyout'),
    )
    
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE, related_name='licenses')
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='purchased_licenses')
    # Link to Order for traceability
    order = models.ForeignKey(Order, on_delete=models.SET_NULL, null=True, blank=True, related_name='licenses')

    license_type = models.CharField(max_length=20, choices=LICENSE_TYPES)
    purchase_price = models.DecimalField(max_digits=20, decimal_places=2)
    
    # Security Token for verification
    verification_token = models.UUIDField(default=uuid.uuid4, unique=True)
    signed_url_expiry = models.DateTimeField(null=True, blank=True)
    
    purchased_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('photo', 'buyer', 'license_type')


class Review(models.Model):
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

class PhotoImpression(models.Model):
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE, related_name='impressions')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

class EmailLog(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    order_id = models.CharField(max_length=255)
    email_type = models.CharField(max_length=100, default='purchase_thankyou')
    sent_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20) # success, failed

    def __str__(self):
        return f"{self.email_type} to {self.user.email} - {self.status}"


class ExchangeRate(models.Model):
    """
    Stores exchange rates for currency conversion.
    Base currency is INR (Indian Rupees).
    """
    CURRENCY_CHOICES = (
        ('USD', 'US Dollar'),
        ('EUR', 'Euro'),
        ('INR', 'Indian Rupee'),
    )
    
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, unique=True)
    rate_to_inr = models.DecimalField(max_digits=10, decimal_places=4, help_text="1 unit of this currency = X INR")
    last_updated = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['currency']
    
    def __str__(self):
        return f"1 {self.currency} = ₹{self.rate_to_inr}"
