import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, ShoppingBag, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import CheckoutModal from './CheckoutModal';

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`);
      setCart(response.data);
    } catch (error) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId) => {
    try {
      await axios.delete(`${API}/cart/item/${productId}`);
      toast.success('Item removed');
      fetchCart();
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading cart...</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="text-center py-12" data-testid="empty-cart">
        <ShoppingBag className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <p className="text-xl text-gray-600 mb-2">Your cart is empty</p>
        <p className="text-gray-500">Start scanning products to add them to your cart</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto" data-testid="cart-page">
      <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
        Shopping Cart
      </h2>

      <div className="space-y-4 mb-6">
        {cart.items.map((item) => (
          <Card key={item.product.id} data-testid={`cart-item-${item.product.id}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  {item.product.image_url ? (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <ShoppingBag className="w-8 h-8 text-indigo-400" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-1">{item.product.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{item.product.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-700">Qty: {item.quantity}</span>
                    <span className="text-gray-700">Price: ${item.product.price.toFixed(2)}</span>
                    <span className="font-bold text-indigo-600">Subtotal: ${item.subtotal.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => removeItem(item.product.id)}
                  data-testid={`remove-item-${item.product.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Total Card */}
      <Card className="bg-gradient-to-r from-indigo-50 to-blue-50 border-2 border-indigo-200">
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center text-2xl font-bold">
            <span>Total:</span>
            <span className="text-indigo-600">${cart.total.toFixed(2)}</span>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            size="lg"
            onClick={() => setShowCheckout(true)}
            data-testid="checkout-btn"
          >
            <CreditCard className="w-5 h-5 mr-2" />
            Proceed to Checkout
          </Button>
        </CardFooter>
      </Card>

      {/* Checkout Modal */}
      {showCheckout && (
        <CheckoutModal 
          total={cart.total} 
          onClose={() => setShowCheckout(false)} 
        />
      )}
    </div>
  );
}