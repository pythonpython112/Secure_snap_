"""
Currency conversion utilities for SecureSnap.
Base currency: INR (Indian Rupees)
Supported currencies: INR, USD, EUR
"""

from decimal import Decimal
from django.core.cache import cache
from .models import ExchangeRate
import requests
from django.utils import timezone
from datetime import timedelta


# Fallback exchange rates (used if API fails)
FALLBACK_RATES = {
    'USD': Decimal('83.00'),  # 1 USD = 83 INR
    'EUR': Decimal('90.00'),  # 1 EUR = 90 INR
    'INR': Decimal('1.00'),   # 1 INR = 1 INR
}

CURRENCY_SYMBOLS = {
    'INR': '₹',
    'USD': '$',
    'EUR': '€',
}


def get_exchange_rates():
    """
    Get current exchange rates from cache or database.
    Returns dict: {'USD': rate, 'EUR': rate, 'INR': 1.0}
    """
    # Try cache first
    cached_rates = cache.get('exchange_rates')
    if cached_rates:
        return cached_rates
    
    # Try database
    rates = {}
    try:
        for rate_obj in ExchangeRate.objects.all():
            rates[rate_obj.currency] = float(rate_obj.rate_to_inr)
        
        if rates:
            # Cache for 12 hours
            cache.set('exchange_rates', rates, 60 * 60 * 12)
            return rates
    except Exception as e:
        print(f"Error fetching rates from database: {e}")
    
    # Use fallback rates
    return {k: float(v) for k, v in FALLBACK_RATES.items()}


def update_exchange_rates():
    """
    Fetch latest exchange rates from API and update database.
    This should be called periodically (e.g., via cron job or celery task).
    """
    try:
        # Using exchangerate-api.com (free tier)
        # You can replace with your preferred API
        response = requests.get(
            'https://api.exchangerate-api.com/v4/latest/INR',
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            rates_from_inr = data.get('rates', {})
            
            # Convert to "X currency = Y INR" format
            # API gives us "1 INR = X currency", we need inverse
            for currency in ['USD', 'EUR', 'INR']:
                if currency in rates_from_inr:
                    if currency == 'INR':
                        rate_to_inr = Decimal('1.00')
                    else:
                        # Inverse: 1 USD = (1 / rate_from_inr) INR
                        rate_to_inr = Decimal(str(1 / rates_from_inr[currency]))
                    
                    ExchangeRate.objects.update_or_create(
                        currency=currency,
                        defaults={'rate_to_inr': rate_to_inr}
                    )
            
            # Clear cache to force refresh
            cache.delete('exchange_rates')
            
            print(f"Exchange rates updated successfully at {timezone.now()}")
            return True
    except Exception as e:
        print(f"Error updating exchange rates: {e}")
        # Initialize with fallback rates if database is empty
        for currency, rate in FALLBACK_RATES.items():
            ExchangeRate.objects.get_or_create(
                currency=currency,
                defaults={'rate_to_inr': rate}
            )
    
    return False


def convert_price(price_inr, target_currency='INR'):
    """
    Convert price from INR to target currency.
    
    Args:
        price_inr: Price in Indian Rupees (Decimal or float)
        target_currency: Target currency code ('INR', 'USD', 'EUR')
    
    Returns:
        Decimal: Converted price
    """
    if target_currency == 'INR':
        return Decimal(str(price_inr))
    
    rates = get_exchange_rates()
    rate_to_inr = Decimal(str(rates.get(target_currency, FALLBACK_RATES[target_currency])))
    
    # Convert: price_inr / rate_to_inr = price_in_target_currency
    # Example: 500 INR / 83 (USD rate) = 6.02 USD
    converted = Decimal(str(price_inr)) / rate_to_inr
    
    return converted.quantize(Decimal('0.01'))  # Round to 2 decimal places


def format_price(price, currency='INR'):
    """
    Format price with currency symbol.
    
    Args:
        price: Price value (Decimal or float)
        currency: Currency code ('INR', 'USD', 'EUR')
    
    Returns:
        str: Formatted price string (e.g., "₹500", "$6.02")
    """
    symbol = CURRENCY_SYMBOLS.get(currency, currency)
    price_decimal = Decimal(str(price))
    
    if currency == 'INR':
        # Indian format: no decimals for whole numbers
        if price_decimal == price_decimal.to_integral_value():
            return f"{symbol}{int(price_decimal)}"
        return f"{symbol}{price_decimal:.2f}"
    else:
        # Western format: always 2 decimals
        return f"{symbol}{price_decimal:.2f}"


def get_price_in_all_currencies(price_inr):
    """
    Get price converted to all supported currencies.
    
    Args:
        price_inr: Base price in INR
    
    Returns:
        dict: {'INR': formatted, 'USD': formatted, 'EUR': formatted}
    """
    return {
        'INR': {
            'value': float(price_inr),
            'formatted': format_price(price_inr, 'INR'),
            'symbol': CURRENCY_SYMBOLS['INR']
        },
        'USD': {
            'value': float(convert_price(price_inr, 'USD')),
            'formatted': format_price(convert_price(price_inr, 'USD'), 'USD'),
            'symbol': CURRENCY_SYMBOLS['USD']
        },
        'EUR': {
            'value': float(convert_price(price_inr, 'EUR')),
            'formatted': format_price(convert_price(price_inr, 'EUR'), 'EUR'),
            'symbol': CURRENCY_SYMBOLS['EUR']
        }
    }
