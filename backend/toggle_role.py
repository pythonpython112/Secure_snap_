import os
import django
import sys

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

def list_users():
    print("\n--- User Directory ---")
    users = User.objects.all().order_by('id')
    for u in users:
        print(f"ID: {u.id} | Email: {u.email} | Role: {u.role} | Is_Photo: {u.is_photographer}")
    return users

def toggle_role():
    args = sys.argv[1:]
    email = None
    target_role = None

    if len(args) == 2:
        email = args[0]
        target_role = args[1].lower()
    else:
        users = list_users()
        if not users.exists():
            print("No users found.")
            return

        email = input("\nEnter email of user to toggle role: ").strip()
        target_role = None

    try:
        user = User.objects.get(email=email)
        
        if target_role:
             if target_role not in ['buyer', 'photographer', 'admin']:
                 print("Invalid role. Use: buyer, photographer, admin")
                 return
             user.role = target_role
             user.is_photographer = (target_role == 'photographer')
             if target_role == 'admin':
                  user.is_staff = True
                  user.is_superuser = True
             elif target_role in ['photographer', 'buyer']:
                  # Optional: keep staff/superuser if they were already admins, 
                  # but for strict role switching, we might want to toggle them off
                  user.is_staff = False
                  user.is_superuser = False
        else:
            # Toggle logic
            if user.role == 'buyer':
                user.role = 'photographer'
                user.is_photographer = True
            else:
                user.role = 'buyer'
                user.is_photographer = False
            
        user.save()
        print(f"SUCCESS: {user.email} is now a {user.role.upper()}.")
        print("Please refresh your frontend to see the changes.")
        
    except User.DoesNotExist:
        print(f"User {email} not found.")

if __name__ == '__main__':
    toggle_role()
