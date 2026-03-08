from django.core.management.base import BaseCommand
from marketplace.currency_utils import update_exchange_rates

class Command(BaseCommand):
    help = 'Fetches current exchange rates from API and updates the database'

    def handle(self, *args, **kwargs):
        self.stdout.write('Fetching exchange rates...')
        try:
            update_exchange_rates()
            self.stdout.write(self.style.SUCCESS('Successfully updated exchange rates'))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Failed to update exchange rates: {e}'))
