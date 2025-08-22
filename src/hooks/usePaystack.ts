
// 6. Payment component hook (hooks/usePaystack.ts)
import { useCallback } from 'react';
import { CreditPackage } from '@/lib/types';

declare global {
    interface Window {
        PaystackPop: any;
    }
}

export const usePaystack = () => {
    const initializePayment = useCallback((
        package: CreditPackage,
        email: string,
        onSuccess: (reference: string) => void,
        onClose: () => void
    ) => {
        const reference = `ai_credits_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

        const handler = window.PaystackPop.setup({
            key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
            email: email,
            amount: package.price,
            currency: package.currency,
            ref: reference,
            metadata: {
                packageId: package.id,
                credits: package.credits,
                custom_fields: [
                    {
                        display_name: "Package",
                        variable_name: "package",
                        value: package.name
                    }
                ]
            },
            channels: ['card', 'mobile_money'], // This enables M-Pesa
            onSuccess: function(transaction: any) {
                onSuccess(transaction.reference);
            },
            onCancel: function() {
                onClose();
            }
        });

        handler.openIframe();
    }, []);

    return { initializePayment };
};