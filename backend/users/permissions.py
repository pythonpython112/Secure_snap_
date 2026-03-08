from rest_framework import permissions
from security.utils import log_security_event

class IsBuyer(permissions.BasePermission):
    """
    Level 1 Access: Buyers and Admins.
    Allows basic marketplace functions (Browse, Purchase, Review, Download).
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        allowed = request.user.role_level >= 1
        
        if not allowed:
            log_security_event(
                'unauthorized_access', 
                f"Unauthorized Level 1 access attempt to {request.path} by {request.user.email} (Level: {request.user.role_level})", 
                user=request.user, 
                request=request
            )
            return False
        return True

class IsBuyerOnly(permissions.BasePermission):
    """
    Strict Buyer-Only Access: ONLY buyers, NO admins.
    Used for cart and other buyer-specific features where admin access must be blocked.
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        # Strictly check role is 'buyer' and NOT admin
        is_buyer_only = request.user.role == 'buyer' and request.user.role_level == 1
        
        if not is_buyer_only:
            log_security_event(
                'unauthorized_cart_access', 
                f"Admin/Non-buyer cart access attempt to {request.path} by {request.user.email} (Role: {request.user.role}, Level: {request.user.role_level})", 
                severity='warning',
                user=request.user, 
                request=request
            )
            return False
        return True

class IsPhotographer(permissions.BasePermission):
    """
    Level 2 Access: Admin only.
    Allows dashboard, uploads, editing, earnings.
    Note: Photographer role has been consolidated into Admin.
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        
        allowed = request.user.role_level >= 2

        if not allowed:
            log_security_event(
                'unauthorized_access', 
                f"Unauthorized Admin access attempt to {request.path} by {request.user.email} (Level: {request.user.role_level})", 
                user=request.user, 
                request=request
            )
            return False
        return True

class IsAdmin(permissions.BasePermission):
    """
    Level 2 Access: Admin only.
    Full system control.
    """
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
            
        allowed = request.user.role_level >= 2

        if not allowed:
            log_security_event(
                'unauthorized_access_admin', 
                f"Unauthorized Admin access attempt to {request.path} by {request.user.email} (Level: {request.user.role_level})", 
                user=request.user, 
                request=request
            )
            return False
        return True
