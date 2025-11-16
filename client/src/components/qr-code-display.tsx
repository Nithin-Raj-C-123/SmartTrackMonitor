import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QRCodeDisplayProps {
  sectionId: string;
  sectionName: string;
}

export function QRCodeDisplay({ sectionId, sectionName }: QRCodeDisplayProps) {
  const qrValue = JSON.stringify({
    id: sectionId,
    name: sectionName,
    type: "railway-track-section",
  });

  const downloadQRCode = () => {
    const svg = document.getElementById(`qr-${sectionId}`) as any;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `qr-code-${sectionName.replace(/\s+/g, "-")}.png`;
          link.click();
          URL.revokeObjectURL(url);
        }
      });
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">QR Code</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="p-4 bg-white rounded-md">
          <QRCodeSVG
            id={`qr-${sectionId}`}
            value={qrValue}
            size={150}
            level="H"
            includeMargin={true}
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          onClick={downloadQRCode}
          data-testid="button-download-qr"
        >
          <Download className="h-4 w-4 mr-2" />
          Download QR Code
        </Button>
      </CardContent>
    </Card>
  );
}
