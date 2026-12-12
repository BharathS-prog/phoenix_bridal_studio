import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'Phoenix Bridal Studio',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3B0D24] via-[#591839] to-[#2B081A] text-[#FBF7F2] p-6 text-center ${className}`}
      >
        <Sparkles className="w-7 h-7 text-[#D4AF37] mb-3" />
        <p className="font-serif text-xl tracking-wide">{fallbackTitle}</p>
        <p className="text-xs text-[#E8D5B7] mt-1">Women Exclusive Bridal Artistry</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
