import React from "react";

interface EmailEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  isEditable: boolean;
  label?: string;
}

const EmailEditor: React.FC<EmailEditorProps> = ({
  value,
  onChange,
  placeholder,
  isEditable,
  label,
}) => {
  return (
    <div className="relative w-full max-w-[600px] mx-auto group hover-glow rounded-xl">
      {label && (
        <div className="mb-2 text-center text-gold/60 text-[9px] font-black tracking-[0.4em] uppercase">
          {label}
        </div>
      )}
      <div className="absolute -inset-1 rounded-xl rainbow-animate opacity-40 blur-[2px] group-hover:opacity-100 transition-opacity duration-500 z-0 shadow-[0_0_20px_rgba(255,0,0,0.2)]" />
      <div className="relative z-[1] rounded-xl bg-editor-bg backdrop-blur-sm border border-editor-border p-[1px] overflow-hidden">
        <span className="absolute z-10 text-gold text-[10px] top-[2px] left-[2px] animate-[star-twinkle_2s_infinite] drop-shadow-[0_0_6px_var(--color-gold)]">★</span>
        <span className="absolute z-10 text-gold text-[10px] top-[2px] right-[2px] animate-[star-twinkle_2.5s_0.3s_infinite] drop-shadow-[0_0_6px_var(--color-gold)]">★</span>
        <span className="absolute z-10 text-gold text-[10px] bottom-[2px] left-[2px] animate-[star-twinkle_3s_0.6s_infinite] drop-shadow-[0_0_6px_var(--color-gold)]">★</span>
        <span className="absolute z-10 text-gold text-[10px] bottom-[2px] right-[2px] animate-[star-twinkle_3.5s_0.9s_infinite] drop-shadow-[0_0_6px_var(--color-gold)]">★</span>
        <textarea
          value={value}
          onChange={(e) => isEditable && onChange(e.target.value)}
          readOnly={!isEditable}
          placeholder={placeholder}
          className={`relative z-[1] w-full min-h-[200px] max-h-[400px] p-5 rounded-[10px] bg-black/40 text-foreground font-mono text-sm leading-relaxed placeholder:text-muted-foreground resize-y focus:outline-none focus:ring-1 focus:ring-gold/20 overflow-y-auto custom-scrollbar ${!isEditable ? "cursor-default" : ""}`}
          style={{ textShadow: "0 0 1px rgba(255,255,255,0.1)" }}
        />
      </div>
    </div>
  );
};

export default EmailEditor;
