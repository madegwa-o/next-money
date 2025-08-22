// app/credits/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { CreditPackage } from '@/lib/types';
import { creditPackages, formatAmount } from '@/lib/credit-packages';
import { usePaystack } from '@/hooks/usePaystack';

const CreditsPage = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
    const [statusMessage, setStatusMessage] = useState('');
    const { initializePayment } = usePaystack();

    // Load Paystack script
    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://js.paystack.co/v1/inline.js';
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const handlePayment = async (creditPackage: CreditPackage) => {
        if (!email) {
            alert('Please enter your email address');
            return;
        }

        setSelectedPackage(creditPackage);
        setLoading(true);
        setPaymentStatus('processing');

        try {
            initializePayment(
                creditPackage,
                email,
                async (reference: string) => {
                    // Payment successful, verify with backend
                    try {
                        const response = await fetch('/api/verify-payment', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                reference,
                                packageId: creditPackage.id,
                                userId: 'current-user-id', // Replace with actual user ID
                            }),
                        });

                        const data = await response.json();

                        if (data.success) {
                            setPaymentStatus('success');
                            setStatusMessage(`Payment successful! ${data.credits} credits have been added to your account.`);
                        } else {
                            setPaymentStatus('error');
                            setStatusMessage('Payment verification failed. Please contact support.');
                        }
                    } catch (error) {
                        setPaymentStatus('error');
                        setStatusMessage('Payment verification failed. Please contact support.');
                    }

                    setLoading(false);
                },
                () => {
                    // Payment cancelled
                    setLoading(false);
                    setPaymentStatus('idle');
                    setSelectedPackage(null);
                }
            );
        } catch (error) {
            setLoading(false);
            setPaymentStatus('error');
            setStatusMessage('Failed to initialize payment. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Buy AI Chat Credits
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Purchase credits to chat with our AI assistant. Choose the perfect package for your needs.
                    </p>
                </div>

                {/* Email Input */}
                <div className="max-w-md mx-auto mb-12">
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter your email for payment"
                        required
                    />
                </div>

                {/* Status Messages */}
                {paymentStatus !== 'idle' && (
                    <div className="max-w-2xl mx-auto mb-8">
                        <div className={`p-4 rounded-lg ${
                            paymentStatus === 'success' ? 'bg-green-100 text-green-800' :
                                paymentStatus === 'error' ? 'bg-red-100 text-red-800' :
                                    'bg-blue-100 text-blue-800'
                        }`}>
                            {statusMessage || (paymentStatus === 'processing' ? 'Processing payment...' : '')}
                        </div>
                    </div>
                )}

                {/* Credit Packages Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                    {creditPackages.map((creditPackage) => (
                        <div
                            key={creditPackage.id}
                            className={`relative bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 ${
                                creditPackage.popular ? 'ring-2 ring-blue-500' : ''
                            }`}
                        >
                            {creditPackage.popular && (
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <span className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                                </div>
                            )}

                            <div className="p-8">
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                    {creditPackage.name}
                                </h3>

                                <div className="mb-6">
                  <span className="text-4xl font-bold text-blue-600">
                    {formatAmount(creditPackage.price)}
                  </span>
                                </div>

                                <div className="mb-6">
                                    <div className="flex items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900">
                      {creditPackage.credits.toLocaleString()}
                    </span>
                                        <span className="text-gray-600 ml-2">credits</span>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <div className="text-sm text-gray-600">
                                        <div className="flex justify-between mb-2">
                                            <span>Per credit:</span>
                                            <span>{formatAmount(creditPackage.price / creditPackage.credits)}</span>
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Perfect for {creditPackage.credits} AI conversations
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handlePayment(creditPackage)}
                                    disabled={loading || !email}
                                    className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                                        creditPackage.popular
                                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                            : 'bg-gray-800 hover:bg-gray-900 text-white'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {loading && selectedPackage?.id === creditPackage.id
                                        ? 'Processing...'
                                        : 'Buy Credits'
                                    }
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Payment Methods */}
                <div className="max-w-4xl mx-auto mt-16">
                    <div className="bg-white rounded-2xl shadow-lg p-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                            Secure Payment Methods
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="flex items-center space-x-4">
                                <div className="bg-green-100 p-3 rounded-full">
                                    <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm12 12H4l8-8 4 4v4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">M-Pesa</h3>
                                    <p className="text-gray-600 text-sm">Pay directly with M-Pesa mobile money</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-4">
                                <div className="bg-blue-100 p-3 rounded-full">
                                    <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0 2 2 0 01-4 0zm8 0a2 2 0 114 0 2 2 0 01-4 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">Debit/Credit Cards</h3>
                                    <p className="text-gray-600 text-sm">Visa, Mastercard, and local cards accepted</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-200">
                            <div className="flex items-center justify-center space-x-8 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    Secure & Encrypted
                                </div>
                                <div className="flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    Instant Credits
                                </div>
                                <div className="flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    24/7 Support
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreditsPage;