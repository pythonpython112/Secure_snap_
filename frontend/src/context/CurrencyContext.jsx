import { createContext, useContext, useState, useEffect } from 'react';
import { marketplace } from '../services/api';

const CurrencyContext = createContext();

export function CurrencyProvider({ children }) {
    const [currency, setCurrency] = useState('INR');
    const [rates, setRates] = useState({});
    const [loading, setLoading] = useState(true);

    const symbols = {
        INR: '₹',
        USD: '$',
        EUR: '€'
    };

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const response = await marketplace.getExchangeRates();
                if (response.data?.rates) {
                    setRates(response.data.rates);
                    localStorage.setItem('exchange_rates', JSON.stringify(response.data.rates));
                }
            } catch (error) {
                console.error("Failed to fetch exchange rates:", error);
                // Fallback to localStorage or defaults
                const cached = localStorage.getItem('exchange_rates');
                if (cached) {
                    setRates(JSON.parse(cached));
                } else {
                    setRates({ INR: 1, USD: 83, EUR: 90 }); // Hard fallback
                }
            } finally {
                setLoading(false);
            }
        };

        // Initialize currency from localStorage
        const savedCurrency = localStorage.getItem('user_currency');
        if (savedCurrency) {
            setCurrency(savedCurrency);
        }

        fetchRates();
    }, []);

    const changeCurrency = (newCurrency) => {
        setCurrency(newCurrency);
        localStorage.setItem('user_currency', newCurrency);
    };

    const convertPrice = (priceInr) => {
        if (currency === 'INR') return priceInr;
        const rate = rates[currency];
        // If rate is missing or 0, return original (fallback)
        if (!rate || rate === 0) return priceInr;

        // Logic: 1 Unit = X INR -> Price / X
        const converted = (parseFloat(priceInr) / parseFloat(rate));
        return converted.toFixed(2);
    };

    const formatPrice = (priceInr) => {
        const symbol = symbols[currency] || '';
        const converted = convertPrice(priceInr);
        return `${symbol}${converted}`;
    };

    return (
        <CurrencyContext.Provider value={{
            currency,
            changeCurrency,
            rates,
            convertPrice,
            formatPrice,
            loading,
            symbols
        }}>
            {children}
        </CurrencyContext.Provider>
    );
}

export const useCurrency = () => useContext(CurrencyContext);
