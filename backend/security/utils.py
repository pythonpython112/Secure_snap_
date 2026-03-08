from .models import SecurityLog

def log_security_event(event_type, description, severity='info', user=None, request=None, metadata=None):
    """
    Utility function to log security events across the application.
    """
    ip_address = None
    user_agent = ""
    
    if request:
        # Get client IP
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip_address = x_forwarded_for.split(',')[0]
        else:
            ip_address = request.META.get('REMOTE_ADDR')
            
        user_agent = request.META.get('HTTP_USER_AGENT', '')
        if not user:
            user = request.user if request.user.is_authenticated else None

    log = SecurityLog.objects.create(
        event_type=event_type,
        severity=severity,
        user=user,
        ip_address=ip_address,
        user_agent=user_agent,
        description=description,
        metadata=metadata or {}
    )

    # Real-time WebSocket Signal
    from channels.layers import get_channel_layer
    from asgiref.sync import async_to_sync
    
    channel_layer = get_channel_layer()
    if channel_layer:
        async_to_sync(channel_layer.group_send)(
            "security_admin_feed",
            {
                "type": "security_alert",
                "message": {
                    "id": log.id,
                    "event_type": log.event_type,
                    "severity": log.severity,
                    "description": log.description,
                    "timestamp": str(log.timestamp),
                    "user": str(log.user.email) if log.user else "Anonymous"
                }
            }
        )
