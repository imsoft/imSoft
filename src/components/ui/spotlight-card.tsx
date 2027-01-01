'use client'

import React, { useRef, useState } from 'react';
import type { SpotlightCardProps } from '@/types/ui'

const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
}) => {
  // Marca 2027: sin degradados. Al pasar el mouse la tarjeta se tiñe de un azul plano y su
  // borde se marca; spotlightColor se ignora (queda en el tipo para no romper a quien lo pasa).
  const divRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [opacity, setOpacity] = useState<number>(0);

  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = e => {
    if (!divRef.current || isFocused) return;

    const rect = divRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Compute rotation from the mouse position
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3; // Max 3 degrees
    const rotateY = ((x - centerX) / centerX) * 3; // Max 3 degrees
    
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleFocus = () => {
    setIsFocused(true);
    setOpacity(0.6);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setOpacity(0);
  };

  const handleMouseEnter = () => {
    setOpacity(0.6);
  };

  const handleMouseLeave = () => {
    setOpacity(0);
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative rounded-3xl border border-border bg-card overflow-hidden p-8 transition-transform duration-300 ease-out ${className}`}
      style={{
        transform: `perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        transformStyle: 'preserve-3d'
      }}
    >
      <div
        className="bg-primary/5 ring-primary/40 pointer-events-none absolute inset-0 rounded-3xl opacity-0 ring-1 ring-inset transition-opacity duration-300 ease-in-out"
        style={{ opacity: opacity > 0 ? 1 : 0 }}
      />
      {children}
    </div>
  );
};

export default SpotlightCard;
