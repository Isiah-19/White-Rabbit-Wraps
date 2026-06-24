import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, Check, Download, ExternalLink, QrCode, Smartphone } from "lucide-react";
import { EventConfig } from "../types";

interface QRCodeHubProps {
  currentEvent: EventConfig;
  appUrl: string;
}

export default function QRCodeHub({ currentEvent, appUrl }: QRCodeHubProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [customUrl, setCustomUrl] = useState<string>("");

  const eventUrl = `${appUrl}?event=${currentEvent.slug}`;

  useEffect(() => {
    setCustomUrl(eventUrl);
  }, [eventUrl]);

  useEffect(() => {
    if (!customUrl) return;

    QRCode.toDataURL(
      customUrl,
      {
        width: 512,
        margin: 2,
        color: {
          dark: "#0a0a0a", // Near black
          light: "#ffffff" // White
        },
        errorCorrectionLevel: "H"
      },
      (err, url) => {
        if (err) {
          console.error("QR Code generation error:", err);
          return;
        }
        setQrCodeUrl(url);
      }
    );
  }, [customUrl]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(customUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy url:", err);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `white-rabbit-qr-${currentEvent.slug}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 shadow-xl" id="qr-code-hub">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-[#29A195]/10 rounded-lg">
          <QrCode className="h-6 w-6 text-[#29A195]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white font-sans">Event QR Code & Link</h2>
          <p className="text-sm text-neutral-400">Generate and print the QR code for print handouts or screen display</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left Side: QR Display Card */}
        <div className="flex flex-col items-center justify-center bg-black/40 border border-neutral-800 p-6 rounded-xl relative overflow-hidden group">
          {/* Accent lighting */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#29A195]/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[#29A195]/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Card Border Details */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#29A195]"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#29A195]"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#29A195]"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#29A195]"></div>

          {/* QR Code Frame */}
          <div className="bg-white p-4 rounded-xl shadow-lg mb-4 hover:scale-[1.02] transition-transform duration-300">
            {qrCodeUrl ? (
              <img src={qrCodeUrl} alt="QR Code" className="w-56 h-56 object-contain" />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center text-neutral-400">
                Generating...
              </div>
            )}
          </div>

          <div className="text-center">
            <p className="text-xs font-mono uppercase tracking-widest text-[#29A195] font-semibold mb-1">
              Scan for Quote Request
            </p>
            <p className="text-base font-bold text-white truncate max-w-xs mb-1">
              {currentEvent.name}
            </p>
            <p className="text-xs text-neutral-400">
              {currentEvent.location} &bull; {currentEvent.date}
            </p>
          </div>
        </div>

        {/* Right Side: Control & Actions Panel */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">
              Target URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-black/60 border border-neutral-800 rounded-lg px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-[#29A195] transition-colors"
              />
              <button
                onClick={copyToClipboard}
                className="bg-neutral-800 hover:bg-neutral-700 text-white p-3 rounded-lg border border-neutral-700 transition-colors flex items-center justify-center"
                title="Copy URL"
              >
                {copied ? <Check className="h-4 w-4 text-[#29A195]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-neutral-500 mt-2">
              Points directly to this specific event's capture form. Submissions will automatically log under <span className="text-[#29A195] font-mono">"{currentEvent.slug}"</span>.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={downloadQRCode}
              disabled={!qrCodeUrl}
              className="flex-1 min-w-[150px] bg-[#29A195] hover:bg-[#29A195]/90 text-white font-bold px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#29A195]/20 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Download QR (PNG)
            </button>
            <a
              href={customUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 min-w-[150px] bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ExternalLink className="h-4 w-4 text-neutral-400" />
              Open Live Page
            </a>
          </div>

          <div className="bg-neutral-900/40 border border-neutral-800/60 p-4 rounded-xl flex gap-3 items-start">
            <Smartphone className="h-5 w-5 text-[#29A195] mt-0.5 shrink-0" />
            <div>
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-1">
                Print Recommendations
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Place this QR code on physical pop-up banners, table tents, flyers, or window decals. Perfect for car shows, exhibitions, and fleet expositions to drive customers directly to your customized digital quote sheet!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
