#!/usr/bin/env python
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

# Force reload environment
load_dotenv(override=True)

email_host = os.getenv('EMAIL_HOST', 'smtp.gmail.com')
email_port = int(os.getenv('EMAIL_PORT', 587))
email_user = os.getenv('EMAIL_HOST_USER')
email_password = os.getenv('EMAIL_HOST_PASSWORD')
from_email = os.getenv('DEFAULT_FROM_EMAIL', email_user)

print("=" * 70)
print("GMAIL SMTP TEST - DirectConnection")
print("=" * 70)
print(f"Host: {email_host}:{email_port}")
print(f"User: {email_user}")
print(f"Password: {email_password[:4]}****{email_password[-4:]}")
print(f"From: {from_email}")
print("=" * 70)

try:
    # Create message
    message = MIMEMultipart()
    message['From'] = from_email
    message['To'] = email_user
    message['Subject'] = 'SecureSnap Email Test'
    
    body = 'This is a test email from SecureSnap. Your MFA code is: 123456'
    message.attach(MIMEText(body, 'plain'))
    
    # Connect to Gmail SMTP
    print("\n[1/4] Connecting to Gmail SMTP server...")
    server = smtplib.SMTP(email_host, email_port)
    
    print("[2/4] Starting TLS encryption...")
    server.starttls()
    
    print("[3/4] Logging in with App Password...")
    server.login(email_user, email_password)
    
    print("[4/4] Sending email...")
    server.send_message(message)
    
    print("\n" + "=" * 70)
    print("✅ SUCCESS! Email sent successfully!")
    print("=" * 70)
    print(f"\nCheck your inbox at: {email_user}")
    print("\nIf you don't see it:")
    print("- Check your spam/junk folder")
    print("- Wait 1-2 minutes for delivery")
    
    server.quit()
    
except smtplib.SMTPAuthenticationError as e:
    print("\n" + "=" * 70)
    print("❌ AUTHENTICATION ERROR")
    print("=" * 70)
    print(f"Error Code: {e.smtp_code}")
    print(f"Error Message: {e.smtp_error.decode()}")
    print("\n🔧 SOLUTION:")
    print("1. The App Password might not be active yet - wait 1-2 minutes and try again")
    print("2. Make sure you copied the password from the yellow box EXACTLY")
    print("3. Verify this Gmail account has 2FA enabled")
    print("4. Try regenerating the App Password:")
    print("   https://myaccount.google.com/apppasswords")
    
except Exception as e:
    print("\n" + "=" * 70)
    print("❌ ERROR")
    print("=" * 70)
    print(f"Error: {type(e).__name__}: {e}")
