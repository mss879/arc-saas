"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

/**
 * Soft radial color fields (peach / coral / amber / blush) drifting
 * slowly over a transparent base — the warm glassy wash behind the hero.
 */
const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;

vec3 blob(vec2 uv, vec2 center, vec3 color, float radius) {
  float d = distance(uv, center);
  float a = smoothstep(radius, 0.0, d);
  return color * a;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  uv.x *= u_res.x / u_res.y;
  float t = u_time * 0.12;

  vec2 c1 = vec2(0.3 + 0.25 * sin(t), 0.35 + 0.2 * cos(t * 0.8));
  vec2 c2 = vec2(0.9 + 0.3 * cos(t * 0.6), 0.4 + 0.25 * sin(t * 0.7));
  vec2 c3 = vec2(0.6 + 0.35 * sin(t * 0.5 + 2.0), 0.75 + 0.2 * cos(t * 0.9 + 1.0));
  vec2 c4 = vec2(1.3 + 0.3 * sin(t * 0.4 + 4.0), 0.7 + 0.25 * cos(t * 0.55));

  vec3 col = vec3(0.0);
  col += blob(uv, c1, vec3(1.0, 0.70, 0.52), 0.75);  // peach
  col += blob(uv, c2, vec3(0.98, 0.55, 0.38), 0.65); // coral
  col += blob(uv, c3, vec3(1.0, 0.85, 0.60), 0.6);   // amber
  col += blob(uv, c4, vec3(1.0, 0.78, 0.68), 0.65);  // blush

  float alpha = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0) * 0.55;
  gl_FragColor = vec4(col, alpha);
}`;

export function WebglGradient({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return; // CSS fallback gradient stays visible
    canvas.style.background = "none"; // shader takes over from the CSS fallback

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // Fullscreen triangle
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.max(1, clientWidth * dpr);
      canvas.height = Math.max(1, clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let running = true;
    const start = performance.now();

    const draw = (now: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    if (reducedMotion) {
      draw(start + 4000); // single static frame
    } else {
      raf = requestAnimationFrame(loop);
    }

    const onVisibility = () => {
      running = document.visibilityState === "visible";
      if (running && !reducedMotion) raf = requestAnimationFrame(loop);
      else cancelAnimationFrame(raf);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none ${className}`}
      // CSS fallback if WebGL is unavailable; the mask fades the canvas edges
      // so the wash never shows a hard horizontal line against the page.
      style={{
        background:
          "radial-gradient(60% 50% at 25% 40%, rgba(255,178,132,0.30), transparent 70%), radial-gradient(50% 45% at 75% 55%, rgba(250,140,97,0.24), transparent 70%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 38%, black 92%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 38%, black 92%, transparent 100%)",
      }}
    />
  );
}
