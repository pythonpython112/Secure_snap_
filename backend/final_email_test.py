import os
import smtplib
from email.mime.text import MIMEText
from dotenv import load_dotenv

load_dotenv(override=True)

email_host = os.getenv('EMAIL_HOST')
email_port = int(os.getenv('EMAIL_PORT'))
email_user = os.getenv('EMAIL_HOST_USER')
email_password = os.getenv('EMAIL_HOST_PASSWORD')

output_file = 'email_test_result.txt'

with open(output_file, 'w', encoding='utf-8') as f:
    f.write("=" * 70 + "\n")
    f.write("GMAIL SMTP TEST\n")
    f.write("=" * 70 + "\n")
    f.write(f"Host: {email_host}:{email_port}\n")
    f.write(f"User: {email_user}\n")
    f.write(f"Password: {email_password[:4]}****{email_password[-4:]}\n")
    f.write("=" * 70 + "\n\n")
    
    try:
        server = smtplib.SMTP(email_host, email_port)
        f.write("[1/4] Connected to Gmail\n")
        
        server.starttls()
        f.write("[2/4] TLS encryption started\n")
        
        server.login(email_user, email_password)
        f.write("[3/4] Login successful!\n")
        
        msg = MIMEText('Test email from SecureSnap. MFA Code: 123456')
        msg['Subject'] = 'SecureSnap Test Email'
        msg['From'] = email_user
        msg['To'] = email_user
        
        server.send_message(msg)
        f.write("[4/4] Email sent!\n\n")
        
        f.write("=" * 70 + "\n")
        f.write("✅ SUCCESS! Email sent successfully!\n")
        f.write("=" * 70 + "\n")
        f.write(f"\nCheck your inbox: {email_user}\n")
        
        server.quit()
        
    except smtplib.SMTPAuthenticationError as e:
        f.write(f"\n❌ AUTHENTICATION ERROR\n")
        f.write(f"Code: {e.smtp_code}\n")
        f.write(f"Message: {e.smtp_error.decode()}\n")
        
    except Exception as e:
        f.write(f"\n❌ ERROR: {type(e).__name__}\n")
        f.write(f"Message: {str(e)}\n")

print(f"Test complete. Results saved to: {output_file}")
