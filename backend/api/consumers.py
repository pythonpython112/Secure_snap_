import json
from channels.generic.websocket import AsyncWebsocketConsumer

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        if self.user.is_authenticated:
            self.group_name = f"user_{self.user.id}_notifications"
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            
            # Join admin group given staff status to receive global updates
            if self.user.is_staff or self.user.is_superuser:
                 self.admin_group_name = "admin_updates"
                 await self.channel_layer.group_add(self.admin_group_name, self.channel_name)

            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def send_notification(self, event):
        await self.send(text_data=json.dumps(event["message"]))

class SecurityFeedConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        if self.scope["user"].is_staff:
            self.group_name = "security_admin_feed"
            await self.channel_layer.group_add(self.group_name, self.channel_name)
            await self.accept()
        else:
            await self.close()

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def security_alert(self, event):
        await self.send(text_data=json.dumps(event["message"]))
