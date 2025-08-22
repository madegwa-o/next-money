
// 3. Credit packages configuration (lib/credit-packages.ts)
import {CreditPackage} from "@/lib/types";

export const creditPackages: CreditPackage[] = [
    {
        id: 'starter',
        name: 'Starter Pack',
        credits: 100,
        price: 50000, // 500 KES in kobo
        currency: 'KES'
    },
    {
        id: 'popular',
        name: 'Popular Pack',
        credits: 300,
        price: 120000, // 1200 KES in kobo
        currency: 'KES',
        popular: true
    },
    {
        id: 'premium',
        name: 'Premium Pack',
        credits: 500,
        price: 180000, // 1800 KES in kobo
        currency: 'KES'
    },
    {
        id: 'enterprise',
        name: 'Enterprise Pack',
        credits: 1000,
        price: 300000, // 3000 KES in kobo
        currency: 'KES'
    }
];
