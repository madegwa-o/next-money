
// 5. API Route for payment verification (app/api/verify-payment/route.ts)
import { NextRequest, NextResponse } from 'next/server';
import {creditPackages} from "@/lib/credit-packages";

export async function POST(request: NextRequest) {
    try {
        const { reference, userId, packageId } = await request.json();

        if (!reference) {
            return NextResponse.json({ error: 'Payment reference is required' }, { status: 400 });
        }

        // Verify payment with Paystack
        const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();

        if (data.status && data.data.status === 'success') {
            // Payment successful, add credits to user account
            const package = creditPackages.find(p => p.id === packageId);

            if (package) {
                // Here you would typically:
                // 1. Add credits to user's account in your database
                // 2. Create a transaction record
                // 3. Send confirmation email

                console.log(`Adding ${package.credits} credits to user ${userId}`);

                return NextResponse.json({
                    success: true,
                    message: 'Payment verified and credits added successfully',
                    credits: package.credits,
                    transaction: data.data
                });
            }
        }

        return NextResponse.json({
            success: false,
            message: 'Payment verification failed'
        }, { status: 400 });

    } catch (error) {
        console.error('Payment verification error:', error);
        return NextResponse.json({
            error: 'Payment verification failed'
        }, { status: 500 });
    }
}