/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';

interface SparklesProps {
  id?: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  particleDensity?: number;
  className?: string;
  particleColor?: string;
  speed?: number;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  targetAlpha: number;
  alphaSpeed: number;
}

export const SparklesCore: React.FC<SparklesProps> = ({
  id = 'sparkles-canvas',
  background = 'transparent',
  minSize = 0.6,
  maxSize = 1.4,
  particleDensity = 120,
  className = '',
  particleColor = '#FFFFFF',
  speed = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number | null>(null);

  // Parse color string easily to rgb
  const hexToRgb = (hex: string): string => {
    // default white
    if (!hex.startsWith('#')) return '255, 255, 255';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return isNaN(r) || isNaN(g) || isNaN(b) ? '255, 255, 255' : `${r}, ${g}, ${b}`;
  };

  const rgbColor = hexToRgb(particleColor);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      
      // Handle high density displays (Retina screens)
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      
      ctx.scale(dpr, dpr);
      
      // Initialize or regenerate particles adjusted to new canvas area
      initParticles(rect.width, rect.height);
    };

    const initParticles = (width: number, height: number) => {
      // Density calculation: adjust count proportionally to container area
      const area = (width * height) / 10000; // per 100x100 block
      const count = Math.round(area * (particleDensity / 30)); 
      
      const newParticles: Particle[] = [];
      for (let i = 0; i < count; i++) {
        newParticles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * (maxSize - minSize) + minSize,
          // Gentle multi-directional slow drift
          speedX: (Math.random() - 0.5) * 0.15 * speed,
          speedY: (Math.random() - 0.5) * 0.15 * speed,
          // Custom fade state
          alpha: Math.random(),
          targetAlpha: Math.random() * 0.8 + 0.2,
          alphaSpeed: Math.random() * 0.008 + 0.002,
        });
      }
      particlesRef.current = newParticles;
    };

    // Keep parent sizing
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Dynamic resize observer to react to sidebar expansions & workspace toggles
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    // Animation Loop
    const drawAndUpdate = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const { width, height } = rect;

      ctx.clearRect(0, 0, width, height);

      // Loop particles
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Particle moving update
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap around bounds with soft padding
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Pulsating glowing alpha update (for that twinkling sparkle star feel)
        if (Math.abs(p.alpha - p.targetAlpha) < 0.01) {
          p.targetAlpha = Math.random() * 0.85 + 0.15;
          p.alphaSpeed = Math.random() * 0.01 + 0.002;
        } else {
          p.alpha += p.alpha > p.targetAlpha ? -p.alphaSpeed : p.alphaSpeed;
        }

        // Clamp values safely
        p.alpha = Math.max(0, Math.min(1, p.alpha));

        // Draw particle with gentle glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgbColor}, ${p.alpha})`;
        
        ctx.shadowBlur = p.size > 1 ? p.size * 2 : 0;
        ctx.shadowColor = `rgba(${rgbColor}, ${p.alpha * 0.5})`;
        
        ctx.fill();
      }

      // Reset shadows for next operations
      ctx.shadowBlur = 0;

      animationRef.current = requestAnimationFrame(drawAndUpdate);
    };

    drawAndUpdate();

    // Clean up
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      resizeObserver.disconnect();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [minSize, maxSize, particleDensity, particleColor, speed]);

  return (
    <div 
      style={{ background }} 
      className={`relative w-full h-full ${className}`}
    >
      <canvas 
        ref={canvasRef} 
        id={id} 
        className="absolute inset-0 block pointer-events-none"
      />
    </div>
  );
};
