import { useEffect, useRef } from "react";

export default function useVSAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    let animationId: number;
    let time = 0;

    const drawVitalSigns = () => {
      ctx.clearRect(0, 0, canvas.width / 2, canvas.height / 2);

      // Set up the vital signs line
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const centerY = canvas.height / 4;
      const amplitude = 30;
      const frequency = 0.02;
      const speed = 0.03;

      ctx.beginPath();

      // Draw the ECG-like waveform
      for (let x = 0; x < canvas.width / 2; x += 2) {
        let y = centerY;

        // Create heartbeat pattern
        const phase = x * frequency - time * speed;
        const heartbeat =
          Math.sin(phase * 4) * Math.exp(-Math.abs(Math.sin(phase)) * 2);

        // Add some baseline noise
        const noise = Math.sin(x * 0.01 + time * 0.05) * 2;

        y += heartbeat * amplitude + noise;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();

      // Draw grid lines
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 0.5;

      // Horizontal grid lines
      for (let y = 0; y < canvas.height / 2; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width / 2, y);
        ctx.stroke();
      }

      // Vertical grid lines
      for (let x = 0; x < canvas.width / 2; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height / 2);
        ctx.stroke();
      }

      time += 1;
      animationId = requestAnimationFrame(drawVitalSigns);
    };

    drawVitalSigns();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, []);

  return canvasRef;
}
