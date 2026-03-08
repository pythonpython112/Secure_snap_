from rest_framework import permissions

class IsPhotographer(permissions.BasePermission):
    """
    Allows access only to users who are registered as photographers.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_photographer)
