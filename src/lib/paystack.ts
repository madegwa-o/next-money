
// 4. Paystack utility functions (lib/paystack.ts)
export const generatePaymentReference = () => {
    return `ai_credits_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

export const formatAmount = (amount: number, currency: string = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
    }).format(amount / 100);
};