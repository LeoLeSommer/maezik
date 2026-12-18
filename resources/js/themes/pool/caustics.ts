import type { ThemeMode } from "@/themes/themeTypes";

import { POOL_PARAMS } from "./params";
import { POOL_SCENE_COLORS, toUnitRgb } from "./palette";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";

const MAX_FRAME_DELTA = 0.1;

const UNIFORMS = [
  "uRes",
  "uT",
  "uScale",
  "uWarp",
  "uSharp",
  "uGlow",
  "uSoft",
  "uTileAmount",
  "uTile",
  "uWater",
  "uDeep",
  "uLight",
] as const;

type UniformName = (typeof UNIFORMS)[number];

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);

  if (!shader) {
    throw new Error("Unable to allocate a shader");
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "Shader compilation failed";

    gl.deleteShader(shader);
    throw new Error(log);
  }

  return shader;
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  let fragmentShader: WebGLShader | null = null;
  let program: WebGLProgram | null = null;

  try {
    fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    program = gl.createProgram();

    if (!program) {
      throw new Error("Unable to allocate a program");
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Program link failed");
    }

    return program;
  } catch (error) {
    if (program) {
      gl.deleteProgram(program);
    }

    throw error;
  } finally {
    gl.deleteShader(vertexShader);

    if (fragmentShader) {
      gl.deleteShader(fragmentShader);
    }
  }
}

export class CausticRenderer {
  private readonly gl: WebGLRenderingContext;
  private readonly program: WebGLProgram;
  private readonly buffer: WebGLBuffer;
  private readonly position: number;
  private readonly locations = new Map<
    UniformName,
    WebGLUniformLocation | null
  >();

  private mode: ThemeMode;
  private time = 0;
  private viewportWidth = 1;
  private viewportHeight = 1;
  private disposed = false;

  constructor(gl: WebGLRenderingContext, mode: ThemeMode) {
    this.gl = gl;
    this.mode = mode;
    this.program = createProgram(gl);
    this.position = gl.getAttribLocation(this.program, "p");
    const buffer = gl.createBuffer();

    if (!buffer) {
      gl.deleteProgram(this.program);
      throw new Error("Unable to allocate a vertex buffer");
    }

    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(this.position);
    gl.vertexAttribPointer(this.position, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  private uniform(name: UniformName): WebGLUniformLocation | null {
    if (!this.locations.has(name)) {
      this.locations.set(name, this.gl.getUniformLocation(this.program, name));
    }

    return this.locations.get(name) ?? null;
  }

  setMode(mode: ThemeMode): void {
    this.mode = mode;
  }

  setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, Math.round(width));
    this.viewportHeight = Math.max(1, Math.round(height));
  }

  renderFrame(dtSeconds: number): void {
    if (this.disposed) {
      return;
    }

    const dt = Math.min(Math.max(dtSeconds, 0), MAX_FRAME_DELTA);

    this.time += dt * POOL_PARAMS.timeAdvance;
    this.draw();
  }

  // Reduced motion: one static frame with no animation loop.
  drawStatic(): void {
    if (this.disposed) {
      return;
    }

    this.time = POOL_PARAMS.staticTime;
    this.draw();
  }

  private draw(): void {
    const gl = this.gl;
    const colors = POOL_SCENE_COLORS[this.mode];
    const u = (name: UniformName) => this.uniform(name);
    const [waterR, waterG, waterB] = toUnitRgb(colors.water);
    const [deepR, deepG, deepB] = toUnitRgb(colors.deep);
    const [lightR, lightG, lightB] = toUnitRgb(colors.light);
    const [tileR, tileG, tileB] = toUnitRgb(colors.tile);

    gl.viewport(0, 0, this.viewportWidth, this.viewportHeight);
    gl.useProgram(this.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(this.position);
    gl.vertexAttribPointer(this.position, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(u("uRes"), this.viewportWidth, this.viewportHeight);
    gl.uniform1f(u("uT"), this.time);
    gl.uniform1f(u("uScale"), POOL_PARAMS.scale);
    gl.uniform1f(u("uWarp"), POOL_PARAMS.warp);
    gl.uniform1f(u("uSharp"), POOL_PARAMS.sharp);
    gl.uniform1f(u("uGlow"), POOL_PARAMS.glow[this.mode]);
    gl.uniform1f(u("uSoft"), POOL_PARAMS.soft);
    gl.uniform1f(u("uTileAmount"), POOL_PARAMS.tile);
    gl.uniform3f(u("uTile"), tileR, tileG, tileB);
    gl.uniform3f(u("uWater"), waterR, waterG, waterB);
    gl.uniform3f(u("uDeep"), deepR, deepG, deepB);
    gl.uniform3f(u("uLight"), lightR, lightG, lightB);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
    this.locations.clear();
  }
}
