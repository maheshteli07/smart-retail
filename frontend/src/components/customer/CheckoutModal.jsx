import { useState } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CreditCard, CheckCircle2, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function CheckoutModal({ total, onClose }) {
  const [processing, setProcessing] = useState(false);
  const [exitQR, setExitQR] = useState(null);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const response = await axios.post(`${API}/checkout`);
      setExitQR(response.data);
      toast.success('Payment successful!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Checkout failed');
    } finally {
      setProcessing(false);
    }
  };

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = exitQR.qr_image;
    link.download = `exit-qr-${exitQR.order_id}.png`;
    link.click();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="checkout-modal">
        {!exitQR ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Complete Payment</DialogTitle>
              <DialogDescription>
                Total Amount: <span className="text-2xl font-bold text-indigo-600">${total.toFixed(2)}</span>
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-700">
                  This is a simulated payment for demo purposes. In production, integrate with real payment gateways like Stripe or Razorpay.
                </p>
              </div>
              
              <Button 
                className="w-full" 
                size="lg"
                onClick={handlePayment}
                disabled={processing}
                data-testid="pay-now-btn"
              >
                <CreditCard className="w-5 h-5 mr-2" />
                {processing ? 'Processing...' : 'Pay Now'}
              </Button>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-6 h-6" />
                Payment Successful!
              </DialogTitle>
              <DialogDescription>
                Show this QR code to the shopkeeper at exit
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4" data-testid="exit-qr-display">
              <div className="bg-white p-4 rounded-lg border-2 border-green-500 flex items-center justify-center">
                <img src={exitQR.qr_image} alt="Exit QR Code" className="w-64 h-64" />
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <p className="text-sm font-medium text-gray-800 mb-1">Important:</p>
                <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                  <li>This QR expires in 10 minutes</li>
                  <li>Can only be used once</li>
                  <li>Order ID: {exitQR.order_id}</li>
                </ul>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={downloadQR} variant="outline" className="flex-1" data-testid="download-qr-btn">
                  <Download className="w-4 h-4 mr-2" />
                  Download QR
                </Button>
                <Button onClick={onClose} className="flex-1" data-testid="close-checkout-btn">
                  Done
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}