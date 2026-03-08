from rest_framework import serializers
from .models import SecurityLog, UserDevice
from django.contrib.auth import get_user_model

User = get_user_model()

class SecurityLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = SecurityLog
        fields = ('id', 'event_type', 'severity', 'username', 'ip_address', 'description', 'metadata', 'timestamp')

class UserDeviceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDevice
        fields = '__all__'
