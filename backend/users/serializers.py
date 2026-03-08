from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import OTPVerification

User = get_user_model()

class UserSignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    role = serializers.CharField(required=False, default='buyer')

    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'password', 'role')

    def create(self, validated_data):
        role = validated_data.get('role', 'buyer')
        if role not in ['buyer', 'photographer']:
             role = 'buyer'

        user = User.objects.create_user(
            email=validated_data['email'],
            username=validated_data['username'],
            password=validated_data['password'],
            role=role,
            is_photographer=(role == 'photographer')
        )
        return user

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import authenticate

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    email = serializers.EmailField(required=False)
    password = serializers.CharField(write_only=True)
    username = serializers.CharField(required=False) # Keep for compatibility

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            user = User.objects.filter(email=email).first()
            if user:
                attrs['username'] = user.username
            else:
                raise serializers.ValidationError("No account found with this email.")
        
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'email', 'username', 'role', 'is_email_verified', 'is_photographer', 'avatar', 'bio', 'location', 'is_staff', 'is_superuser', 'is_mfa_enabled')




class OTPSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)

from .models import UserActivity

class UserActivitySerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username')
    email = serializers.EmailField(source='user.email')

    class Meta:
        model = UserActivity
        fields = ['id', 'username', 'email', 'role', 'status', 'login_time', 'logout_time', 'ip_address']

