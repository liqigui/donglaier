import React, { useState } from 'react';
import { Cpu } from 'lucide-react';

interface MediaBoxProps {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
  imgClassName?: string;
  darkFallback?: boolean;
}

export const MediaBox: React.FC<MediaBoxProps> = ({
  src,
  alt,
  label,
  className = '',
  imgClassName = 'w-full h-full object-contain',
  darkFallback = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 select-none ${
          darkFallback
            ? 'bg-gradient-to-br from-slate-900 to-slate-800 text-slate-400'
            : 'bg-gradient-to-br from-slate-100 to-slate-50 text-slate-400'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <Cpu className="w-8 h-8 opacity-60" strokeWidth={1.5} />
        {label && (
          <span className="font-mono text-xs tracking-tight text-slate-500 px-2 text-center truncate max-w-full">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
        loading="lazy"
      />
    </div>
  );
};
