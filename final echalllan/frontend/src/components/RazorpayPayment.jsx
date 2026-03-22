import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, Loader2, CreditCard, Smartphone, Mail, User, Shield, ArrowRight, Clock } from 'lucide-react';
import api from '../services/api';

// Load Razorpay script dynamically
const loadScript = (src) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const RazorpayPayment = ({ violation, onPaymentSuccess, onClose, user }) => {
  const [loading, setLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('pending'); // 'pending', 'processing', 'success', 'failed'
  const [error, setError] = useState('');
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  
  const amount = violation ? parseFloat(violation.amount).toFixed(2) : '0.00';
  const [transactionId, setTransactionId] = useState('');
  
  // Load Razorpay script on component mount
  useEffect(() => {
    const loadRazorpay = async () => {
      const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!res) {
        setError('Razorpay SDK failed to load. Are you online?');
        return;
      }
      setRazorpayLoaded(true);
    };
    
    loadRazorpay();
  }, []);

  const displayRazorpay = async () => {
    if (!razorpayLoaded) {
      setError('Razorpay SDK is still loading. Please wait...');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Create order on the server
      const orderResponse = await api.post('/api/payments/create-order', {
        amount: amount * 100, // Convert to paise
        violationId: violation.id,
        receipt: `rcpt_${violation.id}_${Date.now()}`
      });

      const { order } = orderResponse.data;
      
      // Razorpay options
      const options = {
        key: orderResponse.data.key,
        amount: order.amount,
        currency: order.currency,
        name: 'E-Challan System',
        description: `Payment for Violation #${violation.id}`,
        order_id: order.id,
        handler: async function (response) {
          setPaymentStatus('processing');
          
          try {
            // Verify payment on the server
            const verifyResponse = await api.post('/api/payments/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              violationId: violation.id,
              amount: amount,
              method: 'razorpay'
            });

            if (verifyResponse.data.success) {
              setPaymentStatus('success');
              setTimeout(() => {
                onPaymentSuccess(verifyResponse.data);
              }, 2000);
            } else {
              setPaymentStatus('failed');
              setError(verifyResponse.data.message || 'Payment verification failed');
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            setPaymentStatus('failed');
            setError(err.response?.data?.message || 'Error verifying payment');
          }
        },
        prefill: {
          name: user?.name || 'Customer',
          email: user?.email || 'customer@example.com',
          contact: user?.phone || '9999999999'
        },
        theme: {
          color: '#F97316' // Orange color to match your theme
        },
        modal: {
          ondismiss: function() {
            if (paymentStatus === 'pending') {
              setError('Payment was cancelled or failed. Please try again.');
            }
          }
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
      
    } catch (err) {
      console.error('Error creating Razorpay order:', err);
      setError(err.response?.data?.message || 'Error initializing payment');
      setPaymentStatus('failed');
    } finally {
      setLoading(false);
    }
  };

  // Success state
  if (paymentStatus === 'success') {
    return (
      <div className="bg-white rounded-xl p-6 w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-6">Your payment of ₹{amount} has been received.</p>
        <button
          onClick={onPaymentSuccess}
          className="bg-orange-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-700 transition-colors"
        >
          Close
        </button>
      </div>
    );
  }

  // Failed state
  if (paymentStatus === 'failed') {
    return (
      <div className="bg-white rounded-xl p-6 w-full text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Verification Failed</h3>
        <p className="text-gray-600 mb-4">{error || 'There was an issue verifying your payment.'}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => setPaymentStatus('pending')}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-orange-700 transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={onClose}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // Handle payment verification
  const handleVerifyPayment = async (e) => {
    e.preventDefault();
    if (!transactionId.trim()) {
      setError('Please enter a transaction ID');
      return;
    }

    try {
      setPaymentStatus('verifying');
      setError('');
      
      const response = await api.post('/api/payments/verify', {
        violationId: violation.id,
        amount: amount,
        transactionId: transactionId.trim(),
        method: 'razorpay'
      });

      if (response.data.success) {
        setPaymentStatus('success');
        setTimeout(() => {
          onPaymentSuccess(response.data);
        }, 2000);
      } else {
        setPaymentStatus('failed');
        setError(response.data.message || 'Payment verification failed');
      }
    } catch (err) {
      console.error('Payment verification error:', err);
      setPaymentStatus('failed');
      setError(err.response?.data?.message || 'An error occurred while verifying payment');
    }
  };

  const handleCopyTransactionId = () => {
    navigator.clipboard.writeText(transactionId);
  };

  // Payment form
  return (
    <div className="bg-white rounded-xl p-6 w-full max-w-md mx-auto shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Pay with Razorpay</h3>
        <button 
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          disabled={loading || paymentStatus === 'processing'}
        >
          <X className="w-6 h-6" />
        </button>
      </div>
      
      {/* Amount Display */}
      <div className="bg-orange-50 p-4 rounded-lg mb-6 border border-orange-100">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Amount</p>
            <p className="text-3xl font-bold text-orange-600">₹{amount}</p>
          </div>
          <div className="bg-white p-3 rounded-lg shadow-sm">
            <CreditCard className="w-8 h-8 text-orange-500" />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2 flex items-center">
          <Clock className="w-3 h-3 mr-1" /> Payment valid for 45 minutes
        </p>
      </div>

      {/* Payment Method */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">PAYMENT METHOD</h4>
        <div className="space-y-3">
          <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-orange-400 cursor-pointer transition-colors">
            <div className="bg-orange-100 p-2 rounded-lg mr-3">
              <CreditCard className="w-5 h-5 text-orange-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Credit / Debit Card</p>
              <p className="text-xs text-gray-500">Pay with any Visa, Mastercard, or Rupay card</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-orange-400 cursor-pointer transition-colors">
            <div className="bg-blue-50 p-2 rounded-lg mr-3">
              <Smartphone className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium">UPI</p>
              <p className="text-xs text-gray-500">Pay using any UPI app</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-orange-400 cursor-pointer transition-colors">
            <div className="bg-green-50 p-2 rounded-lg mr-3">
              <CreditCard className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Net Banking</p>
              <p className="text-xs text-gray-500">All major banks supported</p>
            </div>
            <ArrowRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>
      
      {/* Payment Button */}
      <div className="pt-2">
        <button
          onClick={displayRazorpay}
          disabled={!razorpayLoaded || loading || paymentStatus === 'processing'}
          className={`w-full flex justify-center items-center py-3 px-6 rounded-lg font-medium text-white ${
            !razorpayLoaded || loading || paymentStatus === 'processing'
              ? 'bg-orange-400 cursor-not-allowed'
              : 'bg-orange-600 hover:bg-orange-700'
          } transition-colors shadow-md`}
        >
          {!razorpayLoaded ? (
            'Loading Payment...'
          ) : loading || paymentStatus === 'processing' ? (
            <>
              <Loader2 className="animate-spin w-5 h-5 mr-2" />
              {paymentStatus === 'processing' ? 'Processing...' : 'Preparing Payment...'}
            </>
          ) : (
            `Pay ₹${amount}`
          )}
        </button>
        
        <div className="mt-4 flex items-center justify-center text-xs text-gray-500">
          <Shield className="w-4 h-4 mr-1 text-green-500" />
          <span>Secure & Encrypted Payment</span>
        </div>
        
        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs text-center text-gray-500">
            By continuing, you agree to our <a href="#" className="text-orange-600 hover:underline">Terms of Service</a> and 
            <a href="#" className="text-orange-600 hover:underline"> Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RazorpayPayment;
