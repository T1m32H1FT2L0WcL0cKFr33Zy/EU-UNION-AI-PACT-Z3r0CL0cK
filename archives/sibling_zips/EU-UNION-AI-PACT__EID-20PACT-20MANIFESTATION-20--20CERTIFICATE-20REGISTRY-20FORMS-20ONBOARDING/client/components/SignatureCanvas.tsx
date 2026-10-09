import { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { Button } from '@/components/ui/button';
import { RotateCcw, Check } from 'lucide-react';

export interface SignatureCanvasRef {
  getSignatureData: () => string | null;
  clearSignature: () => void;
  isEmpty: () => boolean;
}

interface SignatureCanvasProps {
  width?: number;
  height?: number;
  className?: string;
  onSignatureChange?: (hasSignature: boolean) => void;
}

export const SignatureCanvas = forwardRef<SignatureCanvasRef, SignatureCanvasProps>(
  ({ width = 400, height = 200, className = '', onSignatureChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);
    const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

    useImperativeHandle(ref, () => ({
      getSignatureData: () => {
        if (!canvasRef.current || !hasSignature) return null;
        return canvasRef.current.toDataURL('image/png');
      },
      clearSignature: () => {
        clearCanvas();
      },
      isEmpty: () => {
        return !hasSignature;
      }
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size
      canvas.width = width;
      canvas.height = height;

      // Configure drawing style
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Fill with transparent background
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, [width, height]);

    const getEventPosition = (event: MouseEvent | TouchEvent): { x: number; y: number } => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      if ('touches' in event) {
        // Touch event
        const touch = event.touches[0] || event.changedTouches[0];
        return {
          x: (touch.clientX - rect.left) * scaleX,
          y: (touch.clientY - rect.top) * scaleY
        };
      } else {
        // Mouse event
        return {
          x: (event.clientX - rect.left) * scaleX,
          y: (event.clientY - rect.top) * scaleY
        };
      }
    };

    const startDrawing = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();
      setIsDrawing(true);
      const position = getEventPosition(event);
      setLastPosition(position);
    };

    const draw = (event: MouseEvent | TouchEvent) => {
      if (!isDrawing) return;
      event.preventDefault();

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const currentPosition = getEventPosition(event);

      ctx.beginPath();
      ctx.moveTo(lastPosition.x, lastPosition.y);
      ctx.lineTo(currentPosition.x, currentPosition.y);
      ctx.stroke();

      setLastPosition(currentPosition);
      
      if (!hasSignature) {
        setHasSignature(true);
        onSignatureChange?.(true);
      }
    };

    const stopDrawing = (event: MouseEvent | TouchEvent) => {
      event.preventDefault();
      setIsDrawing(false);
    };

    const clearCanvas = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
      onSignatureChange?.(false);
    };

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Mouse events
      const handleMouseDown = (e: MouseEvent) => startDrawing(e);
      const handleMouseMove = (e: MouseEvent) => draw(e);
      const handleMouseUp = (e: MouseEvent) => stopDrawing(e);
      const handleMouseLeave = (e: MouseEvent) => stopDrawing(e);

      // Touch events
      const handleTouchStart = (e: TouchEvent) => startDrawing(e);
      const handleTouchMove = (e: TouchEvent) => draw(e);
      const handleTouchEnd = (e: TouchEvent) => stopDrawing(e);

      // Add event listeners
      canvas.addEventListener('mousedown', handleMouseDown);
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseup', handleMouseUp);
      canvas.addEventListener('mouseleave', handleMouseLeave);

      canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
      canvas.addEventListener('touchend', handleTouchEnd, { passive: false });

      return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseup', handleMouseUp);
        canvas.removeEventListener('mouseleave', handleMouseLeave);

        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
      };
    }, [isDrawing, lastPosition, hasSignature]);

    return (
      <div className={`flex flex-col gap-3 ${className}`}>
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="border-2 border-dashed border-primary/30 rounded-lg bg-black/20 backdrop-blur cursor-crosshair touch-none"
            style={{
              maxWidth: '100%',
              height: 'auto',
              aspectRatio: `${width}/${height}`
            }}
          />
          {!hasSignature && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <p className="text-muted-foreground text-sm bg-background/80 px-3 py-1 rounded backdrop-blur">
                Sign here with your mouse or finger
              </p>
            </div>
          )}
        </div>
        
        <div className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearCanvas}
            disabled={!hasSignature}
            className="flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          {hasSignature && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <Check className="h-4 w-4" />
              Signature captured
            </div>
          )}
        </div>
      </div>
    );
  }
);

SignatureCanvas.displayName = 'SignatureCanvas';
