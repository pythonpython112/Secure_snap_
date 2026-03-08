import random
from rest_framework import status, views, permissions
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import UserSignupSerializer, UserSerializer, OTPSerializer, CustomTokenObtainPairSerializer
from .models import OTPVerification
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.core.mail import send_mail
from django.conf import settings
from security.utils import log_security_event


User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        # We need to check if MFA is enabled BEFORE returning tokens
        email = request.data.get('email')
        password = request.data.get('password')
        
        user = User.objects.filter(email=email).first()
        if user and user.check_password(password):
            if user.is_mfa_enabled:
                # Generate and send OTP
                otp_code = ''.join([str(random.randint(0, 9)) for _ in range(6)])
                OTPVerification.objects.create(user=user, otp=otp_code)
                
                log_security_event(
                    'mfa_challenge',
                    f"MFA Challenge initiated for user: {user.email}",
                    user=user,
                    request=request
                )

                # Send Email (Simplified for demo)
                try:
                    print(f"DEBUG: Attempting to send MFA code {otp_code} to {user.email}")
                    send_mail(
                        'SecureSnap MFA Code',
                        f'Your security handshake code is: {otp_code}. This code expires in 10 minutes.',
                        settings.DEFAULT_FROM_EMAIL,
                        [user.email],
                        fail_silently=False,
                    )
                    print("DEBUG: MFA email sent successfully.")
                except Exception as e:
                    print(f"DEBUG: Failed to send MFA email: {e}")

                return Response({
                    'mfa_required': True,
                    'email': user.email,
                    'message': 'MFA handshake required. Code sent to email.'
                }, status=status.HTTP_200_OK)

        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            log_security_event(
                'login_success',
                f"User logged in successfully: {request.data.get('email')}",
                request=request
            )
        return response


class ToggleMFAView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        enabled = request.data.get('enabled', not user.is_mfa_enabled)
        user.is_mfa_enabled = enabled
        user.save()
        
        log_security_event(
            'mfa_toggle',
            f"MFA {'activated' if enabled else 'deactivated'} for user: {user.email}",
            severity='info',
            user=user,
            request=request
        )
        
        return Response({
            "status": "SUCCESS",
            "is_mfa_enabled": user.is_mfa_enabled,
            "message": f"Multi-Factor Authentication {'enabled' if enabled else 'disabled'}."
        })

class MFAVerifyView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')
        
        try:
            user = User.objects.get(email=email)
            otp_record = OTPVerification.objects.filter(user=user, otp=otp, is_verified=False).latest('created_at')
            
            if otp_record.is_expired():
                return Response({"error": "Handshake code expired"}, status=status.HTTP_400_BAD_REQUEST)
            
            otp_record.is_verified = True
            otp_record.save()
            
            log_security_event(
                'mfa_success',
                f"MFA handshake verified for user: {user.email}",
                user=user,
                request=request
            )
            
            refresh = RefreshToken.for_user(user)
            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data
            })
            
        except (User.DoesNotExist, OTPVerification.DoesNotExist):
            return Response({"error": "Invalid verification code"}, status=status.HTTP_400_BAD_REQUEST)



class SignupView(views.APIView):

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        print(f"DEBUG: Signup request data: {request.data}")
        serializer = UserSignupSerializer(data=request.data)
        if serializer.is_valid():
            try:
                user = serializer.save()
                
                # Generate OTP
                otp_code = ''.join([str(random.randint(0, 9)) for _ in range(6)])
                OTPVerification.objects.create(user=user, otp=otp_code)
                
                log_security_event(
                    'otp_sent', 
                    f"OTP generated for user: {user.email}", 
                    user=user, 
                    request=request
                )

                
                # Send OTP via Email
                try:
                    subject = 'Welcome to SecureSnap - Verify Your Identity'
                    message = f'Welcome to SecureSnap! Your identity verification code is: {otp_code}. This code will expire in 10 minutes.'
                    from_email = settings.DEFAULT_FROM_EMAIL
                    recipient_list = [user.email]
                    
                    send_mail(subject, message, from_email, recipient_list)
                    print(f"DEBUG: Successfully sent OTP {otp_code} to {user.email}")
                except Exception as e:
                    print(f"DEBUG: Failed to send email: {str(e)}")
                    # We still return 201 because the user is created, 
                    # but in production, you might want to handle this differently.
                
                return Response({
                    "message": "User created. Please verify your email with OTP code sent to your email.",
                    "user": UserSerializer(user).data
                }, status=status.HTTP_201_CREATED)

            except Exception as e:
                print(f"DEBUG: Error during signup save: {str(e)}")
                return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        print(f"DEBUG: Signup validation failed: {serializer.errors}")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class VerifyOTPView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']
            
            try:
                user = User.objects.get(email=email)
                otp_record = OTPVerification.objects.filter(user=user, otp=otp, is_verified=False).latest('created_at')
                
                if otp_record.is_expired():
                    return Response({"error": "OTP expired"}, status=status.HTTP_400_BAD_REQUEST)
                
                user.is_email_verified = True
                user.save()
                otp_record.is_verified = True
                otp_record.save()
                
                log_security_event(
                    'otp_verified',
                    f"OTP verified successfully for user: {user.email}",
                    user=user,
                    request=request
                )
                
                # Generate JWT

                refresh = RefreshToken.for_user(user)
                
                return Response({
                    "message": "Email verified successfully",
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "user": UserSerializer(user).data
                })
            except (User.DoesNotExist, OTPVerification.DoesNotExist):
                return Response({"error": "Invalid OTP or Email"}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MeView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UpgradeToCreatorView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.is_photographer:
            return Response({"message": "You are already a verified creator."}, status=status.HTTP_400_BAD_REQUEST)
        
        user.is_photographer = True
        user.role = 'photographer'
        user.save()

        log_security_event(
            'account_upgrade',
            f"User account upgraded to Creator status: {user.email}",
            severity='info',
            user=user,
            request=request
        )

        return Response({
            "status": "SUCCESS",
            "message": "Identity verified. Creator commands activated.",
            "user": UserSerializer(user).data
        })

