import { useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '@/App';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ScanLine, Package, ShoppingCart } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function QRScanner() {
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scannedProduct, setScannedProduct] = useState(null);
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const scannerInitialized = useRef(false);

  useEffect(() => {
    if (scanning && !scannerInitialized.current) {
      initScanner();
    }
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
  }, [scanning]);

  const initScanner = () => {
    scannerInitialized.current = true;
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );
    
    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;
  };

  const onScanSuccess = async (decodedText) => {
    if (scannerRef.current) {
      scannerRef.current.clear();
      scannerRef.current = null;
      scannerInitialized.current = false;
    }
    setScanning(false);
    await handleQRCode(decodedText);
  };

  const onScanFailure = (error) => {
    // Silent - scanning errors are normal
  };

  const handleQRCode = async (qrData) => {
    try {
      const response = await axios.get(`${API}/products/qr/${qrData}`);
      setScannedProduct(response.data);
      toast.success('Product found!');
    } catch (error) {
      toast.error('Product not found');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    await handleQRCode(manualCode);
    setManualCode('');
  };

  const addToCart = async (productId) => {
    try {
      await axios.post(`${API}/cart/add`, {
        product_id: productId,
        quantity: 1
      });
      toast.success('Added to cart!');
      setScannedProduct(null);
      navigate('/customer/cart');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart');
    }
  };

  return (
    <div className="max-w-2xl mx-auto" data-testid="qr-scanner">
      <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
        Scan Product QR Code
      </h2>

      <div className="space-y-6">
        {/* Camera Scanner */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScanLine className="w-5 h-5" />
              Camera Scanner
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!scanning ? (
              <Button 
                onClick={() => setScanning(true)} 
                className="w-full"
                data-testid="start-scan-btn"
              >
                <ScanLine className="w-4 h-4 mr-2" />
                Start Scanning
              </Button>
            ) : (
              <div>
                <div id="qr-reader" className="w-full"></div>
                <Button 
                  onClick={() => {
                    if (scannerRef.current) {
                      scannerRef.current.clear();
                      scannerRef.current = null;
                      scannerInitialized.current = false;
                    }
                    setScanning(false);
                  }} 
                  variant="outline" 
                  className="w-full mt-4"
                  data-testid="stop-scan-btn"
                >
                  Stop Scanning
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual Entry */}
        <Card>
          <CardHeader>
            <CardTitle>Manual QR Code Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="qr-code">Enter QR Code</Label>
                <Input
                  id="qr-code"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Paste QR code here"
                  data-testid="manual-qr-input"
                />
              </div>
              <Button type="submit" className="w-full" data-testid="manual-submit-btn">
                Search Product
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Scanned Product Display */}
        {scannedProduct && (
          <Card className="border-2 border-green-500" data-testid="scanned-product">
            <CardHeader>
              <CardTitle className="text-green-600">Product Found!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-video bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                {scannedProduct.image_url ? (
                  <img src={scannedProduct.image_url} alt={scannedProduct.name} className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <Package className="w-16 h-16 text-indigo-400" />
                )}
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">{scannedProduct.name}</h3>
                <p className="text-gray-600 mb-4">{scannedProduct.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold text-indigo-600">${scannedProduct.price.toFixed(2)}</span>
                  <span className="text-gray-600">Stock: {scannedProduct.stock}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button 
                  className="flex-1" 
                  onClick={() => addToCart(scannedProduct.id)}
                  disabled={scannedProduct.stock === 0}
                  data-testid="add-scanned-to-cart-btn"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setScannedProduct(null)}
                  data-testid="clear-scanned-btn"
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}