import os
from django.core.wsgi import get_wsgi_application

# Use 'core.settings' as the default settings module for the 'vercel' deployment.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

application = get_wsgi_application()

# This is the variable name Vercel expects
app = application
