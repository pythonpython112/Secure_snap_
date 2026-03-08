import os
import django
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from marketplace.models import Photo
from security.models import SecurityLog
from security.utils import log_security_event

User = get_user_model()

def seed_data():
    # Clear existing data
    Photo.objects.all().delete()
    SecurityLog.objects.all().delete()
    
    # Create Superuser
    if not User.objects.filter(email='admin@securesnap.com').exists():
        admin = User.objects.create_superuser(username='admin', email='admin@securesnap.com', password='admin123')
        admin.is_email_verified = True
        admin.is_photographer = True
        admin.role = 'admin'
        admin.save()
        print("Superuser created: admin@securesnap.com / admin123")

    # Create a photographer
    if not User.objects.filter(email='photographer@example.com').exists():
        photographer = User.objects.create_user(username='photographer1', email='photographer@example.com', password='pass123')
        photographer.is_email_verified = True
        photographer.is_photographer = True
        photographer.role = 'photographer'
        photographer.save()
        print("Photographer created")

    else:
        photographer = User.objects.get(email='photographer@example.com')

    # Add sample photos with URLs
    photos_data = [
        {
            'title': 'Cyber City Nights',
            'description': 'Neon drenched streets of a futuristic Tokyo.',
            'price': Decimal('45.00'),
            'is_encrypted': True,
            'format': 'RAW',
            'thumbnail_url': 'https://images.unsplash.com/photo-1510511459019-5dee995d3042?auto=format&fit=crop&w=400&q=80',
            'preview_url': 'https://images.unsplash.com/photo-1510511459019-5dee995d3042?auto=format&fit=crop&w=800&q=80'
        },
        {
            'title': 'Neural Network 01',
            'description': 'Abstract visualization of a deep learning model.',
            'price': Decimal('60.00'),
            'is_encrypted': True,
            'format': 'PNG',
            'thumbnail_url': 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80',
            'preview_url': 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80'
        },
        {
            'title': 'Future Pulse',
            'description': 'High speed data cables glowing in the dark.',
            'price': Decimal('30.00'),
            'is_encrypted': False,
            'format': 'JPG',
            'thumbnail_url': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
            'preview_url': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80'
        }
    ]
    
    # Create professional seed data
    print("Seeding photos...")
    for p_data in photos_data:
        Photo.objects.create(author=photographer, **p_data)
    
    # Clean start for SIEM - let the system log real events
    print("SIEM ledger cleared for real-time monitoring.")

    print("Seed complete!")


if __name__ == '__main__':
    seed_data()
