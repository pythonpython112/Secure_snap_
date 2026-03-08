from django.urls import path
from .views import SIEMOverviewView, SecurityLogListView, UserDevicesView, SecurityAuditReportView, UserActivityView

urlpatterns = [
    path('overview/', SIEMOverviewView.as_view(), name='siem-overview'),
    path('logs/', SecurityLogListView.as_view(), name='security-logs'),
    path('devices/', UserDevicesView.as_view(), name='user-devices'),
    path('report/audit/', SecurityAuditReportView.as_view(), name='security-audit-report'),
    path('users/activity/', UserActivityView.as_view(), name='user-activity'),
]

