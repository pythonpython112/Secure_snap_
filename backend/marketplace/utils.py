import os
from PIL import Image, ImageDraw, ImageFont
from django.core.files.base import ContentFile
from io import BytesIO

def apply_watermark(image_field, text="SECURES SNAP"):
    """
    Applies a repeating semi-transparent text watermark across the entire image.
    This prevents easy removal and secures the asset preview.
    """
    # Open the original image
    img = Image.open(image_field)
    img = img.convert("RGBA")
    
    # Create an overlay for the watermark
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    # Dynamic font size
    width, height = img.size
    font_size = int(width / 15)
    
    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except:
        font = ImageFont.load_default()

    # Tiled Watermark Logic
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    
    # Fixed spacing
    spacing_x = tw * 1.5
    spacing_y = th * 3
    
    # Draw repeating pattern
    for y in range(0, height, int(spacing_y)):
        row_offset = (y // int(spacing_y)) % 2 * (spacing_x / 2)
        for x in range(0, width + int(spacing_x), int(spacing_x)):
            # Draw with 45 degree tilt (optional, but complex with simple draw.text)
            # For simplicity, we draw standard repeating rows
            draw.text((x - row_offset, y), text, font=font, fill=(255, 255, 255, 50))
    
    # Combine original with overlay
    watermarked = Image.alpha_composite(img, overlay)
    watermarked = watermarked.convert("RGB")
    
    # Scale down for preview (Enterprise requirement: Lower-resolution)
    max_preview_dimension = 1200
    if max(width, height) > max_preview_dimension:
        ratio = max_preview_dimension / max(width, height)
        new_size = (int(width * ratio), int(height * ratio))
        watermarked = watermarked.resize(new_size, Image.LANCZOS)
    
    # Save with reduced quality
    temp_handle = BytesIO()
    watermarked.save(temp_handle, format='JPEG', quality=65)
    temp_handle.seek(0)
    
    return ContentFile(temp_handle.read())

def create_thumbnail(image_field, size=(400, 500)):
    img = Image.open(image_field)
    img.thumbnail(size)
    
    temp_handle = BytesIO()
    img.save(temp_handle, format='JPEG', quality=70)
    temp_handle.seek(0)
    
    return ContentFile(temp_handle.read())

from django.core.mail import send_mail, EmailMessage
from django.conf import settings
from django.utils import timezone
import mimetypes

def send_purchase_thankyou_email(user, items):
    """
    Sends a professional invoice email with the purchased images as attachments.
    Automatically handles currency conversion (INR to USD) for global clarity.
    """
    from .models import EmailLog
    from .currency_utils import convert_price, format_price
    
    subject = "Your SecureSnap Purchase Invoice"
    
    # Calculate totals in both currencies
    total_amount_inr = sum(float(item.price) for item in items)
    total_amount_usd = convert_price(total_amount_inr, 'USD')
    
    purchase_date = timezone.now().strftime("%Y-%m-%d %H:%M:%S")
    order_source = items[0].order if items else None
    display_order_id = str(order_source.id) if order_source else f"SNAP-{timezone.now().strftime('%Y%m%d')}-{user.id}"
    
    # Generate HTML Body
    items_html = ""
    for item in items:
        price_inr = float(item.price)
        price_usd = convert_price(price_inr, 'USD')
        
        items_html += f"""
        <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">{item.photo.title}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">{item.license_type.title()}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
                <span style="color: #0f172a; font-weight: 600;">${float(price_usd):.2f}</span><br>
                <small style="color: #94a3b8; font-size: 10px;">(₹{price_inr:.2f})</small>
            </td>
        </tr>
        """

    html_message = f"""
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: auto; padding: 20px; color: #0f172a;">
        <h2 style="color: #0f172a; border-bottom: 2px solid #0f172a; padding-bottom: 10px;">SecureSnap Purchase Invoice</h2>
        <p>Hello {user.username or user.email},</p>
        <p>Thank you for your purchase from <strong>SecureSnap</strong>. Your order has been successfully confirmed. Please find your invoice details below and the purchased assets attached to this email.</p>
        
        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Order ID:</strong> {display_order_id}</p>
            <p style="margin: 5px 0;"><strong>Purchase Date:</strong> {purchase_date}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
                <tr style="background: #0f172a; color: #fff;">
                    <th style="padding: 10px; text-align: left;">Image Title</th>
                    <th style="padding: 10px; text-align: left;">License</th>
                    <th style="padding: 10px; text-align: right;">Price</th>
                </tr>
            </thead>
            <tbody>
                {items_html}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2" style="padding: 15px; text-align: right; font-weight: bold;">Total Amount:</td>
                    <td style="padding: 15px; text-align: right; font-weight: bold;">
                        <span style="font-size: 20px; color: #0f172a;">${float(total_amount_usd):.2f}</span><br>
                        <small style="color: #94a3b8; font-size: 12px;">(₹{total_amount_inr:.2f} INR)</small>
                    </td>
                </tr>
            </tfoot>
        </table>

        <p style="font-size: 14px; color: #64748b;">You can also access your license tokens and high-resolution files at any time through the "My Orders" dashboard on SecureSnap.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="text-align: center; font-size: 12px; color: #94a3b8;">
            SecureSnap Team <br>
            Enterprise Cybersecure Photo Marketplace
        </p>
    </div>
    """

    # Plain text version for fallback
    plain_message = f"""
Hello {user.username or user.email},

Thank you for your purchase from SecureSnap.
Your order has been successfully confirmed.

Order Details:
Order ID: {display_order_id}
Purchase Date: {purchase_date}
Total Amount: ${float(total_amount_usd):.2f} (₹{total_amount_inr:.2f} INR)

The purchased images are attached to this email.

SecureSnap Team
"""
    
    try:
        email = EmailMessage(
            subject,
            plain_message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
        )
        email.content_subtype = "html" # Set to HTML
        email.body = html_message # Use HTML for body if supported, or use attach_alternative

        # Attach Images
        for item in items:
            if item.photo.original_file:
                file_path = item.photo.original_file.path
                if os.path.exists(file_path):
                    content_type, encoding = mimetypes.guess_type(file_path)
                    content_type = content_type or 'application/octet-stream'
                    with open(file_path, 'rb') as f:
                        email.attach(
                            os.path.basename(file_path),
                            f.read(),
                            content_type
                        )
            elif item.photo.preview_file: # Fallback to preview if original is missing
                 file_path = item.photo.preview_file.path
                 if os.path.exists(file_path):
                    with open(file_path, 'rb') as f:
                        email.attach(os.path.basename(file_path), f.read(), 'image/jpeg')

        email.send(fail_silently=False)
        print(f"SUCCESS: Purchase invoice email with attachments sent to {user.email}")
        
        # Log the success
        EmailLog.objects.create(
            user=user,
            order_id=display_order_id,
            status='success'
        )
        return True
    except Exception as e:
        import traceback
        error_msg = f"CRITICAL: Failed to send invoice email to {user.email}: {str(e)}"
        print(error_msg)
        traceback.print_exc()
        
        # Log the failure
        EmailLog.objects.create(
            user=user,
            order_id=display_order_id,
            status='failed'
        )
        return False
        
def send_exclusivity_certificate_email(user, item):
    """
    Sends a certificate of exclusivity for photos purchased with an Exclusive Buyout license.
    """
    from .models import EmailLog
    subject = f"CERTIFICATE OF EXCLUSIVITY: '{item.photo.title}'"
    
    purchase_date = timezone.now().strftime("%Y-%m-%d %H:%M:%S")
    certificate_id = f"CERT-{timezone.now().strftime('%Y%m%d')}-{item.id}"
    
    html_message = f"""
    <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: auto; padding: 40px; border: 2px solid #0f172a; border-radius: 20px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0f172a; margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 0.2em;">Exclusive Buyout Protocol</h1>
            <p style="color: #64748b; font-size: 10px; font-weight: bold; text-transform: uppercase; margin-top: 5px;">Registry ID: {certificate_id}</p>
        </div>
        
        <div style="border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 20px 0; margin-bottom: 30px;">
            <p style="font-size: 14px; color: #334155; line-height: 1.6;">
                This document serves as formal verification that <strong>{user.username or user.email}</strong> has acquired a 
                <strong>DEEP EXCLUSIVE BUYOUT LICENSE</strong> for the following asset:
            </p>
            
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0;">
                <p style="margin: 0; font-size: 11px; font-weight: bold; color: #94a3b8; text-transform: uppercase;">Asset Codename</p>
                <p style="margin: 5px 0 15px 0; font-size: 18px; font-weight: bold; color: #0f172a;">{item.photo.title}</p>
                
                <p style="margin: 0; font-size: 11px; font-weight: bold; color: #94a3b8; text-transform: uppercase;">License Class</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #0891b2;">FULL_EXCLUSIVE_OWNERSHIP</p>
            </div>
            
            <p style="font-size: 12px; color: #64748b;">
                As of <strong>{purchase_date}</strong>, this asset has been permanently withdrawn from the global registry. 
                Full commercial rights, distribution control, and intellectual property nodes have been transferred to the licensee.
            </p>
        </div>
        
        <div style="text-align: center; font-size: 10px; color: #94a3b8; text-transform: uppercase;">
            <p style="margin: 0;">Verified by SecureSnap Integrity Protocols</p>
            <p style="margin: 5px 0;">All other licenses terminated in perpituity</p>
        </div>
    </div>
    """
    
    # Plain text version for fallback
    plain_message = f"""
    CERTIFICATE OF EXCLUSIVITY
    Registry ID: {certificate_id}
    
    This document serves as formal verification that {user.username or user.email} has acquired a 
    DEEP EXCLUSIVE BUYOUT LICENSE for the asset: '{item.photo.title}'.
    
    License Class: FULL_EXCLUSIVE_OWNERSHIP
    Date of Transfer: {purchase_date}
    
    This asset has been permanently withdrawn from the global registry. Full commercial rights have been transferred.
    
    Verified by SecureSnap Integrity Protocols.
    """
    
    try:
        send_mail(
            subject,
            plain_message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            html_message=html_message,
            fail_silently=False,
        )
        
        EmailLog.objects.create(
            user=user,
            order_id=certificate_id,
            status='success'
        )
        return True
    except Exception:
        EmailLog.objects.create(
            user=user,
            order_id=certificate_id,
            status='failed'
        )
        return False


def fulfill_order(order, transaction_id):
    from django.db import transaction
    from .models import License
    from django.utils import timezone
    
    if order.payment_status == 'success':
        return
    
    with transaction.atomic():
        order.payment_status = 'success'
        order.order_status = 'confirmed'
        order.transaction_id = transaction_id
        order.save()
        
        purchased_items = []
        for item in order.items.all():
            license, created = License.objects.get_or_create(
                photo=item.photo, 
                buyer=order.user, 
                license_type=item.license_type, 
                defaults={'purchase_price': item.price, 'order': order}
            )
            
            # If license already existed but was not linked to this order, update it (optional but cleaner)
            if not created and not license.order:
                license.order = order
                license.save()
            if item.license_type == 'exclusive':
                item.photo.is_archived = True
            
            item.photo.sales_count += 1
            item.photo.save()
            purchased_items.append(item)

            # Real-time WebSockets
            try:
                from channels.layers import get_channel_layer
                from asgiref.sync import async_to_sync
                channel_layer = get_channel_layer()
                if channel_layer:
                    # Notify Photographer
                    async_to_sync(channel_layer.group_send)(
                        f"user_{item.photo.author.id}_notifications", 
                        {
                            "type": "send_notification", 
                            "message": {
                                "title": "Sale Confirmed", 
                                "body": f"Asset '{item.photo.title}' has been purchased.",
                                "amount": str(item.photo.price), 
                                "type": "sale", 
                                "timestamp": str(timezone.now())
                            }
                        }
                    )
                    # Notify Admin
                    async_to_sync(channel_layer.group_send)(
                        "admin_updates", 
                        {
                            "type": "send_notification", 
                            "message": {
                                "type": "sale", 
                                "amount": str(item.photo.price), 
                                "timestamp": str(timezone.now())
                            }
                        }
                    )
            except Exception:
                pass # WebSocket notification optional for reliability

        # Notify Buyer for Instant Unlock
        try:
            from channels.layers import get_channel_layer
            from asgiref.sync import async_to_sync
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    f"user_{order.user.id}_notifications",
                    {
                        "type": "send_notification",
                        "message": {
                            "title": "Payment Successful",
                            "body": f"Your {len(purchased_items)} assets are now unlocked and available for download.",
                            "type": "payment_success",
                            "order_id": str(order.id)
                        }
                    }
                )
        except Exception:
            pass

        # Send Emails
        send_purchase_thankyou_email(order.user, purchased_items)
        
        # If any item is exclusive, send the certificate
        for item in purchased_items:
            if item.license_type == 'exclusive':
                send_exclusivity_certificate_email(order.user, item)
        
        # Clear user's cart after successful purchase
        from .models import CartItem
        CartItem.objects.filter(user=order.user).delete()
