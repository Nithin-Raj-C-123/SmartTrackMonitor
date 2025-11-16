import { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QRScannerProps {
  onScanSuccess: (sectionId: string, sectionName: string) => void;
  onClose: () => void;
}

export function QRScanner({ onScanSuccess, onClose }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          try {
            const data = JSON.parse(decodedText);
            if (data.type === "railway-track-section") {
              onScanSuccess(data.id, data.name);
              stopScanning();
              toast({
                title: "QR Code Scanned",
                description: `Section ${data.name} detected`,
              });
            }
          } catch (error) {
            console.error("Invalid QR code format", error);
          }
        },
        () => {
          // Ignore scan errors (no QR code in frame)
        }
      );

      setIsScanning(true);
    } catch (error) {
      console.error("Failed to start scanner", error);
      toast({
        title: "Scanner Error",
        description: "Failed to access camera",
        variant: "destructive",
      });
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (error) {
        console.error("Failed to stop scanner", error);
      }
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">Scan QR Code</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          data-testid="button-close-scanner"
        >
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div id="qr-reader" className="w-full rounded-md overflow-hidden"></div>
        
        {!isScanning ? (
          <Button
            onClick={startScanning}
            className="w-full"
            data-testid="button-start-scan"
          >
            <Camera className="h-4 w-4 mr-2" />
            Start Scanning
          </Button>
        ) : (
          <Button
            onClick={stopScanning}
            variant="outline"
            className="w-full"
            data-testid="button-stop-scan"
          >
            Stop Scanning
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
