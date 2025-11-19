import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingCart, Shield, Zap, QrCode, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  const roles = [
    {
      title: 'Customer',
      description: 'Scan, shop, and checkout seamlessly',
      icon: ShoppingCart,
      color: 'from-blue-500 to-cyan-500',
      path: '/auth/customer',
      testId: 'customer-role-card'
    },
    {
      title: 'Shopkeeper',
      description: 'Verify exits and manage inventory',
      icon: Shield,
      color: 'from-green-500 to-emerald-500',
      path: '/auth/shopkeeper',
      testId: 'shopkeeper-role-card'
    },
    {
      title: 'Admin',
      description: 'Manage products and analytics',
      icon: Zap,
      color: 'from-purple-500 to-pink-500',
      path: '/auth/admin',
      testId: 'admin-role-card'
    }
  ];

  const features = [
    { icon: QrCode, text: 'QR-Based Product Scanning' },
    { icon: CheckCircle2, text: 'Secure Exit Verification' },
    { icon: ShoppingCart, text: 'Seamless Checkout' },
    { icon: Shield, text: 'Theft Prevention' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 space-y-6">
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent"
            style={{ fontFamily: 'Playfair Display, serif' }}
            data-testid="landing-title"
          >
            Smart Retail Checkout
          </h1>
          <p 
            className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Experience the future of retail with QR-based shopping, instant payments, and secure exit verification
          </p>
          
          {/* Features Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mt-12">
            {features.map((feature, idx) => (
              <div 
                key={idx} 
                className="flex flex-col items-center gap-2 p-4 bg-white/60 backdrop-blur-sm rounded-lg border border-gray-200"
                data-testid={`feature-${idx}`}
              >
                <feature.icon className="w-8 h-8 text-indigo-600" />
                <span className="text-sm text-gray-700 text-center">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="max-w-5xl mx-auto">
          <h2 
            className="text-3xl font-bold text-center mb-8 text-gray-800"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            Choose Your Role
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {roles.map((role, idx) => (
              <Card 
                key={idx}
                className="group hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-indigo-300 overflow-hidden"
                onClick={() => navigate(role.path)}
                data-testid={role.testId}
              >
                <div className={`h-2 bg-gradient-to-r ${role.color}`}></div>
                <CardContent className="p-6 space-y-4">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${role.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <role.icon className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{role.title}</h3>
                    <p className="text-gray-600">{role.description}</p>
                  </div>
                  <Button 
                    className="w-full group-hover:bg-indigo-600 transition-colors"
                    data-testid={`${role.title.toLowerCase()}-btn`}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-gray-200 shadow-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h3>
            <div className="space-y-4 text-gray-700">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <p className="font-semibold">Scan Product QR Codes</p>
                  <p className="text-sm text-gray-600">Use your phone camera to scan QR codes on products</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-green-600 font-bold">2</span>
                </div>
                <div>
                  <p className="font-semibold">Add to Cart & Checkout</p>
                  <p className="text-sm text-gray-600">Review your items and complete payment</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-purple-600 font-bold">3</span>
                </div>
                <div>
                  <p className="font-semibold">Get Exit QR & Leave</p>
                  <p className="text-sm text-gray-600">Show your exit QR to the shopkeeper and collect your items</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}