from django.contrib.auth.signals import user_logged_in, user_logged_out
from django.dispatch import receiver
from .models import UserActivity
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.utils import timezone

@receiver(user_logged_in)
def log_user_login(sender, request, user, **kwargs):
    ip = request.META.get('REMOTE_ADDR')
    UserActivity.objects.create(
        user=user,
        role=user.role,
        ip_address=ip,
        status='online'
    )
    
    channel_layer = get_channel_layer()
    if channel_layer:
        async_to_sync(channel_layer.group_send)(
            "security_admin_feed",
            {
                "type": "security.alert",
                "message": {
                    "event_type": "user_activity",
                    "username": user.username,
                    "email": user.email,
                    "role": user.role,
                    "status": "online",
                    "timestamp": timezone.now().isoformat(),
                    "ip_address": ip,
                    "description": f"User {user.username} logged in",
                    "severity": "info"
                }
            }
        )

@receiver(user_logged_out)
def log_user_logout(sender, request, user, **kwargs):
    activity = UserActivity.objects.filter(user=user, status='online').last()
    if activity:
        activity.logout_time = timezone.now()
        activity.status = 'offline'
        activity.save()
    
    channel_layer = get_channel_layer()
    if channel_layer:
        async_to_sync(channel_layer.group_send)(
            "security_admin_feed",
            {
                "type": "security.alert",
                "message": {
                    "event_type": "user_activity",
                    "username": user.username,
                    "email": user.email,
                    "role": user.role,
                    "status": "offline",
                    "timestamp": timezone.now().isoformat(),
                    "description": f"User {user.username} logged out",
                    "severity": "info"
                }
            }
        )
