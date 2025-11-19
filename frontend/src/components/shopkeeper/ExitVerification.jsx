import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import axios from 'axios';
import { API } from '@/App';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScanLine, CheckCircle2, XCircle, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export default function ExitVerification() {
  const [manualCode, setManualCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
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
      'exit-qr-reader',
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
    await verifyExitQR(decodedText);
  };

  const onScanFailure = (error) => {
    // Silent
  };

  const verifyExitQR = async (qrData) => {
    try {
      const response = await axios.post(`${API}/verify-exit`, { qr_data: qrData });
      setVerificationResult({ success: true, data: response.data });
      toast.success('Exit verified successfully!');
    } catch (error) {
      setVerificationResult({ 
        success: false, 
        message: error.response?.data?.detail || 'Verification failed' 
      });
      toast.error(error.response?.data?.detail || 'Verification failed');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    await verifyExitQR(manualCode);
    setManualCode('');
  };

  return (
    <div className="max-w-3xl mx-auto" data-testid="exit-verification">
      <h2 className="text-3xl font-bold mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
        Exit Verification Scanner
      </h2>

      <div className="space-y-6">
        {/* Camera Scanner */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScanLine className="w-5 h-5" />
              Scan Exit QR Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!scanning ? (
              <Button 
                onClick={() => setScanning(true)} 
                className="w-full" 
                size="lg"
                data-testid="start-exit-scan-btn"
              >
                <ScanLine className="w-5 h-5 mr-2" />
                Start Exit Scanner
              </Button>
            ) : (
              <div>
                <div id="exit-qr-reader" className="w-full"></div>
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
                  data-testid="stop-exit-scan-btn"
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
            <CardTitle>Manual Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="exit-code">Enter Exit QR Code Data</Label>
                <Input
                  id="exit-code"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="order_id:token"
                  data-testid="manual-exit-input"
                />
              </div>
              <Button type="submit" className="w-full" data-testid="verify-exit-btn">
                Verify Exit
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Verification Result */}
        {verificationResult && (
          <Card 
            className={`border-2 ${verificationResult.success ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}
            data-testid="verification-result"
          >
            <CardHeader>
              <CardTitle className={`flex items-center gap-2 ${verificationResult.success ? 'text-green-700' : 'text-red-700'}`}>
                {verificationResult.success ? (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    Exit Verified!
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6" />
                    Verification Failed
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {verificationResult.success ? (
                <div className="space-y-4">
                  <Alert className="bg-white border-green-200">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Customer is authorized to exit with the following items:
                    </AlertDescription>
                  </Alert>

                  <div className="bg-white rounded-lg p-4 border border-green-200">
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">Order ID</p>
                      <p className="font-mono font-bold">{verificationResult.data.order.id}</p>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="text-2xl font-bold text-green-600">${verificationResult.data.order.total_amount.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4" />
                      Items to Hand Out:
                    </p>
                    {verificationResult.data.order.items.map((item, idx) => (
                      <div key={idx} className="bg-white rounded p-3 border border-green-200 flex items-center justify-between">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                        </div>
                        <Badge variant="success">Paid</Badge>
                      </div>
                    ))}
                  </div>

                  <Button 
                    onClick={() => setVerificationResult(null)} 
                    className="w-full"
                    data-testid="clear-result-btn"
                  >
                    Clear & Scan Next
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Alert className="bg-white border-red-200">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                      {verificationResult.message}
                    </AlertDescription>
                  </Alert>
                  <Button 
                    onClick={() => setVerificationResult(null)} 
                    variant="destructive"
                    className="w-full"
                    data-testid="clear-error-btn"
                  >
                    Try Again
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}