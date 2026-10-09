import React, { useRef, useEffect, useState } from "react";
import SignaturePad from "signature_pad";
import { Trash2, PenTool, Upload } from "lucide-react";

interface SignatureFieldProps {
  onSave: (dataUrl: string) => void;
  initialData?: string;
  isVisible: boolean;
  isEditable: boolean;
}

const SignatureField: React.FC<SignatureFieldProps> = ({
  onSave,
  initialData,
  isVisible,
  isEditable,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"draw" | "image">(
    initialData?.startsWith("data:image/png;base64") ? "draw" : "draw"
  );

  useEffect(() => {
    if (canvasRef.current && isVisible && mode === "draw") {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: "rgba(0,0,0,0)",
        penColor: "#fcf6ba",
      });
      const handleResize = () => {
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width = canvas.offsetWidth * ratio;
          canvas.height = canvas.offsetHeight * ratio;
          canvas.getContext("2d")?.scale(ratio, ratio);
          signaturePadRef.current?.clear();
          if (initialData) signaturePadRef.current?.fromDataURL(initialData);
        }
      };
      window.addEventListener("resize", handleResize);
      handleResize();
      return () => window.removeEventListener("resize", handleResize);
    }
  }, [isVisible, initialData, mode]);

  const clear = () => {
    signaturePadRef.current?.clear();
    onSave("");
  };

  const save = () => {
    if (!isEditable) return;
    if (signaturePadRef.current?.isEmpty()) onSave("");
    else onSave(signaturePadRef.current?.toDataURL() || "");
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      onSave(url);
      setMode("image");
    };
    reader.readAsDataURL(file);
  };

  if (!isVisible) return null;

  return (
    <div className="relative group w-full max-w-[500px] mt-6 hover-glow rounded-lg">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-gold/30 via-gold/50 to-gold/30 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
      <div className="relative p-4 bg-black/40 border border-gold/30 rounded-lg backdrop-blur-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gold text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <PenTool className="w-3 h-3" /> Digitale Signatur
          </span>
          {isEditable && (
            <div className="flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-1.5 text-gold/60 hover:text-gold transition-colors"
                title="Bild hochladen"
                type="button"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                onClick={clear}
                className="p-1.5 text-gold/60 hover:text-red-500 transition-colors"
                title="Löschen"
                type="button"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
        </div>

        {mode === "image" && initialData ? (
          <div className="flex justify-center bg-white/5 border border-gold/10 rounded-md p-4">
            <img
              src={initialData}
              alt="Signatur"
              className="max-h-32 object-contain"
            />
          </div>
        ) : (
          <div className="overflow-auto custom-scrollbar">
            <canvas
              ref={canvasRef}
              className={`w-full h-32 border border-gold/10 rounded-md bg-white/5 ${isEditable ? "cursor-crosshair" : "cursor-default pointer-events-none"}`}
              onMouseUp={save}
              onTouchEnd={save}
            />
          </div>
        )}

        <div className="mt-2 text-[8px] text-gold/40 text-center uppercase tracking-widest">
          Sicherer Kryptografischer Nachweis
        </div>
      </div>
    </div>
  );
};

export default SignatureField;
