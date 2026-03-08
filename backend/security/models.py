from django.db import models
from django.conf import settings

class SecurityLog(models.Model):
    EVENT_TYPES = (
        ('login_success', 'Successful Login'),
        ('login_failed', 'Failed Login Attempt'),
        ('otp_sent', 'OTP Sent'),
        ('otp_verified', 'OTP Verified'),
        ('unauthorized_access', 'Unauthorized Access Attempt'),
        ('digital_asset_download', 'Digital Asset Download'),
        ('encryption_event', 'Encryption/Decryption Event'),
        ('rate_limit_exceeded', 'Rate Limit Exceeded'),
    )
    
    SEVERITY_LEVELS = (
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('critical', 'Critical'),
    )

    event_type = models.CharField(max_length=50, choices=EVENT_TYPES)
    severity = models.CharField(max_length=10, choices=SEVERITY_LEVELS, default='info')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    description = models.TextField()
    metadata = models.JSONField(default=dict, blank=True)
    
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.event_type} - {self.timestamp}"

class UserDevice(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='trusted_devices')
    device_name = models.CharField(max_length=255)
    device_id = models.CharField(max_length=255, unique=True)
    is_trusted = models.BooleanField(default=False)
    last_login = models.DateTimeField(auto_now=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
