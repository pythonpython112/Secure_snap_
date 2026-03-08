import os
import smtplib
from dotenv import load_dotenv

load_dotenv(override=True)

email_host = os.getenv('EMAIL_HOST')
email_port = int(os.getenv('EMAIL_PORT'))
email_user = os.getenv('EMAIL_HOST_USER')
email_password = os.getenv('EMAIL_HOST_PASSWORD')

print("=" * 70)
print("FULL DIAGNOSTIC TEST")
print("=" * 70)
print(f"Host: {email_host}")
print(f"Port: {email_port}")
print(f"Username: {email_user}")
print(f"Password: {email_password}")
print("=" * 70)

try:
    server = smtplib.SMTP(email_host, email_port)
    server.set_debuglevel(2)  # Show all SMTP communication
    server.starttls()
    server.login(email_user, email_password)
    print("\n✅ SUCCESS!")
    server.quit()
except Exception as e:
    print(f"\n❌ ERROR: {e}")
    print(f"\nError type: {type(e).__name__}")
