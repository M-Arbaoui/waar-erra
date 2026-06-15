"use client";
import { useEffect, useRef } from "react";

export default function PlayerAvatar({ username, size = 80 }: { username: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    const hash = username.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
    const hue = Math.abs(hash) % 360;

    // Background
    ctx.fillStyle = `hsl(${hue},25%,8%)`;
    ctx.fillRect(0, 0, size, size);

    // Pixel grid identicon (5×5 mirrored)
    const gridSize = 5;
    const cellW = size / gridSize;
    const cellH = size / gridSize;

    for (let col = 0; col < Math.ceil(gridSize / 2); col++) {
      for (let row = 0; row < gridSize; row++) {
        const seed = Math.abs((hash * (row * 31 + col + 7)) ^ (hash >> (row + col + 1)));
        if (seed % 3 !== 0) {
          const lightness = 45 + (seed % 20);
          const sat = 50 + (seed % 30);
          ctx.fillStyle = `hsl(${(hue + 15) % 360},${sat}%,${lightness}%)`;
          // Left cell
          ctx.fillRect(col * cellW + 1, row * cellH + 1, cellW - 2, cellH - 2);
          // Mirror right
          if (col < gridSize - 1 - col) {
            ctx.fillRect((gridSize - 1 - col) * cellW + 1, row * cellH + 1, cellW - 2, cellH - 2);
          }
        }
      }
    }

    // Subtle border overlay
    ctx.strokeStyle = `hsla(${hue},40%,60%,0.25)`;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
  }, [username, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ display: "block", imageRendering: "pixelated", borderRadius: 10 }}
    />
  );
}
