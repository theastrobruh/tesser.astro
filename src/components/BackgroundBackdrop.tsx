import React from 'react';
import { BackgroundPreset } from '../types/game';

interface BackgroundBackdropProps {
  background: BackgroundPreset;
}

export const BackgroundBackdrop: React.FC<BackgroundBackdropProps> = ({ background }) => {
  const isImage = background.type === 'image' && Boolean(background.imageDataUrl);
  const gradientStyle = `linear-gradient(${background.angle}deg, ${background.colorTop} 0%, ${background.colorMid} 52%, ${background.colorBottom} 100%)`;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500"
      style={{ background: gradientStyle }}
      aria-hidden="true"
    >
      {isImage && background.imageDataUrl && (
        <img
          src={background.imageDataUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500"
          style={{
            filter: `blur(${background.imageBlur ?? 2}px) brightness(${1 - (background.imageDim ?? 0.25)})`,
            transform: (background.imageBlur ?? 0) > 0 ? 'scale(1.04)' : 'scale(1)',
          }}
        />
      )}

      {/* Soft radial depth vignette so the 3D cube remains the clear focal anchor */}
      <div
        className="absolute inset-0"
        style={{
          background:
            background.lightTone === 'neutral'
              ? 'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.18) 0%, rgba(28,24,18,0.16) 100%)'
              : 'radial-gradient(circle at 50% 48%, rgba(255,244,230,0.06) 0%, rgba(8,7,6,0.48) 100%)',
        }}
      />
    </div>
  );
};
