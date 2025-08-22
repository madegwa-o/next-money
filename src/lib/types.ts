
// 2. Types (lib/types.ts)
export interface CreditPackage {
    id: string;
    name: string;
    credits: number;
    price: number; // in kobo (1 KES = 100 kobo)
    currency: string;
    popular?: boolean;
}

export interface PaymentData {
    email: string;
    amount: number;
    currency: string;
    reference: string;
    packageId: string;
    userId?: string;
}