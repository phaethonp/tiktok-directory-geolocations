import React, { useState, useEffect } from 'react';
import { Check, X, Loader, MessageCircle, Briefcase, Eye, TrendingUp, ArrowRight } from 'lucide-react';

export default function VerificationPage() {
  const [status, setStatus] = useState('loading');
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const email = urlParams.get('email');

    setTimeout(() => {
      if (token && email) {
        setStatus('success');
        setUserData({
          displayName: 'Maria K.',
          username: 'maria_athens',
          email: 'maria@example.com',
          city: 'Athens',
          country: 'Greece'
        });
      } else {
        setStatus('invalid');
      }
    }, 1500);
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-pink-100 rounded-full mx-auto flex items-center justify-center mb-6">
            <Loader className="w-10 h-10 text-pink-600 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verifying Your Email...</h2>
          <p className="text-gray-600">Please wait while we confirm your email address</p>
        </div>
      </div>
    );
  }

  if (status === 'invalid') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full mx-auto flex items-center justify-center mb-6">
            <X className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h2>
          <p className="text-gray-600 mb-6">This verification link is invalid or has expired.</p>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm text-gray-700 mb-2"><strong>Common reasons:</strong></p>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Link has expired (24 hour limit)</li>
              <li>Email already verified</li>
              <li>Link was already used</li>
              <li>Incorrect or incomplete link</li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition">
              Resend Verification Email
            </button>
            <button className="w-full bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-3xl w-full">
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-green-500 rounded-full mx-auto flex items-center justify-center mb-6 animate-bounce">
            <Check className="w-14 h-14 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Email Verified! 🎉</h1>
          <p className="text-xl text-gray-600">Welcome to the full Boostt experience, {userData?.displayName}!</p>
        </div>

        <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl">✨</span>
            Features Now Unlocked:
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Direct Messaging</h3>
                  <p className="text-sm text-gray-600">Connect with 1,247+ creators in {userData?.city}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Brand Alerts</h3>
                  <p className="text-sm text-gray-600">Get notified of collaboration opportunities</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Premium Placement</h3>
                  <p className="text-sm text-gray-600">Higher ranking in search results</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Eye className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Profile Analytics</h3>
                  <p className="text-sm text-gray-600">See who's viewing your listing</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Your Verified Profile</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Profile URL:</p>
              <code className="text-pink-600 font-mono text-sm">boostt.io/creator/{userData?.username}</code>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-green-700 font-medium">Verified</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 text-white py-4 rounded-lg font-semibold hover:from-pink-700 hover:to-purple-700 transition shadow-lg flex items-center justify-center gap-2">
            <span>Explore {userData?.city} Creators</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          
          <div className="grid md:grid-cols-2 gap-3">
            <button className="bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
              View My Profile
            </button>
            <button className="bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition">
              Browse Brand Deals
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Questions? <a href="#" className="text-pink-600 hover:underline font-medium">Contact our support team</a>
          </p>
        </div>
      </div>
    </div>
  );
}