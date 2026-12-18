import type { ThemeColors, ThemeMode } from "@/themes/themeTypes";

import {
  advanceDropScheduler,
  createDrop,
  createDropScheduler,
  createIntroDrops,
  type Drop,
  type DropSchedulerState,
  type IntroDrop,
} from "./drops";
import { STATIC_DROPS, STATIC_SIMULATION_STEPS } from "./motion";
import { deriveWashPalette, toUnitRgb, type WashPalette } from "./palette";
import { AQUARELLE_PARAMS } from "./params";
import {
  DECAY_SHADER,
  DISPLAY_SHADER,
  PAPER_SHADER,
  PERMEABILITY_SHADER,
  RAY_FACTOR_SHADER,
  RAY_SHADER,
  UPDATE_SHADER,
  VERTEX_SHADER,
} from "./shaders";
import {
  MAX_STEPS_PER_FRAME,
  MAX_STEPS_PER_SECOND,
  scheduleSteps,
} from "./simulation";

const WATER_RATE = 0.11;
// Coarse-grained flow: the backdrop runs half as many steps per second at twice the flow and
// evaporation rate, which matches the approved 60 fps mockup at a fraction of the GPU cost.
const FLOW_SCALE = 2;
const MAX_FRAME_DELTA = 0.1;
const MAX_STEPS_CEILING = MAX_STEPS_PER_FRAME;

type ProgramInfo = {
  program: WebGLProgram;
  locations: Map<string, WebGLUniformLocation | null>;
};

type RenderTarget = {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
};

type Targets = {
  a: RenderTarget;
  b: RenderTarget;
  paper: RenderTarget;
  ray: RenderTarget;
  pkBase: RenderTarget;
  pk: RenderTarget;
};

type PreparedPalette = WashPalette & {
  paperRgb: [number, number, number];
};

function compileShader(
  gl: WebGL2RenderingContext,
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

function createProgram(
  gl: WebGL2RenderingContext,
  vertexShader: WebGLShader,
  fragmentSource: string,
): ProgramInfo {
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();

  if (!program) {
    gl.deleteShader(fragmentShader);
    throw new Error("Unable to allocate a program");
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? "Program link failed";

    gl.deleteProgram(program);
    throw new Error(log);
  }

  return { program, locations: new Map() };
}

function uniform(
  gl: WebGL2RenderingContext,
  info: ProgramInfo,
  name: string,
): WebGLUniformLocation | null {
  if (!info.locations.has(name)) {
    info.locations.set(name, gl.getUniformLocation(info.program, name));
  }

  return info.locations.get(name) ?? null;
}

type Passes = {
  paper: ProgramInfo;
  permeability: ProgramInfo;
  rayFactor: ProgramInfo;
  update: ProgramInfo;
  display: ProgramInfo;
  ray: ProgramInfo;
  decay: ProgramInfo;
};

function createPasses(gl: WebGL2RenderingContext): Passes {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const created: ProgramInfo[] = [];

  try {
    const paper = createProgram(gl, vertexShader, PAPER_SHADER);

    created.push(paper);
    const permeability = createProgram(gl, vertexShader, PERMEABILITY_SHADER);

    created.push(permeability);
    const rayFactor = createProgram(gl, vertexShader, RAY_FACTOR_SHADER);

    created.push(rayFactor);
    const update = createProgram(gl, vertexShader, UPDATE_SHADER);

    created.push(update);
    const display = createProgram(gl, vertexShader, DISPLAY_SHADER);

    created.push(display);
    const ray = createProgram(gl, vertexShader, RAY_SHADER);

    created.push(ray);
    const decay = createProgram(gl, vertexShader, DECAY_SHADER);

    created.push(decay);

    return { paper, permeability, rayFactor, update, display, ray, decay };
  } catch (error) {
    for (const info of created) {
      gl.deleteProgram(info.program);
    }

    throw error;
  } finally {
    gl.deleteShader(vertexShader);
  }
}

export class WatercolorRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly params = AQUARELLE_PARAMS;
  private readonly paperPass: ProgramInfo;
  private readonly permeabilityPass: ProgramInfo;
  private readonly rayFactorPass: ProgramInfo;
  private readonly updatePass: ProgramInfo;
  private readonly displayPass: ProgramInfo;
  private readonly rayPass: ProgramInfo;
  private readonly decayPass: ProgramInfo;
  private readonly programs: ProgramInfo[];

  private targets: Targets | null = null;
  private palette: PreparedPalette;
  private simWidth = 0;
  private simHeight = 0;
  private viewportWidth = 1;
  private viewportHeight = 1;
  private maxSteps = MAX_STEPS_CEILING;
  private stepsPerSecond = MAX_STEPS_PER_SECOND;
  private queue: Drop[] = [];
  private intro: IntroDrop[] = [];
  private introElapsed = 0;
  private scheduler: DropSchedulerState;
  private accumulator = 0;
  private disposed = false;

  constructor(
    gl: WebGL2RenderingContext,
    colors: ThemeColors,
    mode: ThemeMode,
  ) {
    this.gl = gl;
    this.palette = this.preparePalette(colors, mode);
    this.scheduler = createDropScheduler();
    const passes = createPasses(gl);

    this.paperPass = passes.paper;
    this.permeabilityPass = passes.permeability;
    this.rayFactorPass = passes.rayFactor;
    this.updatePass = passes.update;
    this.displayPass = passes.display;
    this.rayPass = passes.ray;
    this.decayPass = passes.decay;
    this.programs = [
      passes.paper,
      passes.permeability,
      passes.rayFactor,
      passes.update,
      passes.display,
      passes.ray,
      passes.decay,
    ];
  }

  private preparePalette(
    colors: ThemeColors,
    mode: ThemeMode,
  ): PreparedPalette {
    return {
      ...deriveWashPalette(colors, mode),
      paperRgb: toUnitRgb(colors.background),
    };
  }

  setPalette(colors: ThemeColors, mode: ThemeMode): void {
    this.palette = this.preparePalette(colors, mode);
  }

  setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, Math.round(width));
    this.viewportHeight = Math.max(1, Math.round(height));
  }

  setMaxSteps(steps: number): void {
    this.maxSteps = Math.max(1, Math.min(MAX_STEPS_CEILING, Math.floor(steps)));
  }

  setStepsPerSecond(steps: number): void {
    this.stepsPerSecond = Math.max(0, steps);
    this.accumulator = 0;
  }

  private createTarget(
    width: number,
    height: number,
    internalFormat: number,
    format: number,
    type: number,
    filter: number,
  ): RenderTarget {
    const gl = this.gl;
    const texture = gl.createTexture();

    if (!texture) {
      throw new Error("Unable to allocate a texture");
    }

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      internalFormat,
      width,
      height,
      0,
      format,
      type,
      null,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const framebuffer = gl.createFramebuffer();

    if (!framebuffer) {
      gl.deleteTexture(texture);
      throw new Error("Unable to allocate a framebuffer");
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );

    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.deleteFramebuffer(framebuffer);
      gl.deleteTexture(texture);
      throw new Error("Incomplete float render target");
    }

    return { texture, framebuffer };
  }

  private deleteTarget(target: RenderTarget): void {
    this.gl.deleteFramebuffer(target.framebuffer);
    this.gl.deleteTexture(target.texture);
  }

  private allocate(width: number, height: number): void {
    const gl = this.gl;

    this.targets = null;
    const paper = this.createTarget(
      width,
      height,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      gl.LINEAR,
    );
    const created: RenderTarget[] = [paper];
    let a: RenderTarget;
    let b: RenderTarget;
    let ray: RenderTarget;
    let pkBase: RenderTarget;
    let pk: RenderTarget;

    try {
      a = this.createTarget(
        width,
        height,
        gl.RGBA32F,
        gl.RGBA,
        gl.FLOAT,
        gl.NEAREST,
      );
      created.push(a);
      b = this.createTarget(
        width,
        height,
        gl.RGBA32F,
        gl.RGBA,
        gl.FLOAT,
        gl.NEAREST,
      );
      created.push(b);
      ray = this.createTarget(
        width,
        height,
        gl.RGBA16F,
        gl.RGBA,
        gl.HALF_FLOAT,
        gl.NEAREST,
      );
      created.push(ray);
      pkBase = this.createTarget(
        width,
        height,
        gl.RGBA16F,
        gl.RGBA,
        gl.HALF_FLOAT,
        gl.NEAREST,
      );
      created.push(pkBase);
      pk = this.createTarget(
        width,
        height,
        gl.RGBA16F,
        gl.RGBA,
        gl.HALF_FLOAT,
        gl.NEAREST,
      );
      created.push(pk);
    } catch (error) {
      for (const target of created) {
        this.deleteTarget(target);
      }

      throw error;
    }

    this.targets = { a, b, paper, ray, pkBase, pk };
    this.simWidth = width;
    this.simHeight = height;
    this.clear();

    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, paper.framebuffer);
    gl.viewport(0, 0, width, height);
    gl.useProgram(this.paperPass.program);
    gl.uniform2f(uniform(gl, this.paperPass, "uSz"), width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.bakePermeability();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  // The paper channels are static: precompute permeability, threshold and fibre orientation
  // once per allocation instead of recomputing them for every neighbour on every step.
  private bakePermeability(): void {
    const gl = this.gl;
    const targets = this.targets;
    const params = this.params;

    if (!targets) {
      return;
    }

    const pass = this.permeabilityPass;

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.pkBase.framebuffer);
    gl.viewport(0, 0, this.simWidth, this.simHeight);
    gl.useProgram(pass.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, targets.paper.texture);
    gl.uniform1i(uniform(gl, pass, "uP"), 0);
    gl.uniform1f(uniform(gl, pass, "uThr"), params.thr);
    gl.uniform1f(uniform(gl, pass, "uHet"), params.het);
    gl.uniform1f(uniform(gl, pass, "uFib"), params.fib);
    gl.uniform1f(uniform(gl, pass, "uFL"), params.fl);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Fold the current white-ray field into the baked permeability once per frame so each
  // simulation step only reads the state and the permeability textures.
  private updatePermeability(): void {
    const gl = this.gl;
    const targets = this.targets;

    if (!targets) {
      return;
    }

    const pass = this.rayFactorPass;

    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.pk.framebuffer);
    gl.viewport(0, 0, this.simWidth, this.simHeight);
    gl.useProgram(pass.program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targets.pkBase.texture);
    gl.uniform1i(uniform(gl, pass, "uPK"), 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, targets.ray.texture);
    gl.uniform1i(uniform(gl, pass, "uRayT"), 2);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  setSize(width: number, height: number): boolean {
    const nextWidth = Math.max(1, Math.round(width));
    const nextHeight = Math.max(1, Math.round(height));

    if (
      this.targets &&
      this.simWidth === nextWidth &&
      this.simHeight === nextHeight
    ) {
      return false;
    }

    if (this.targets) {
      this.deleteTarget(this.targets.a);
      this.deleteTarget(this.targets.b);
      this.deleteTarget(this.targets.paper);
      this.deleteTarget(this.targets.ray);
      this.deleteTarget(this.targets.pkBase);
      this.deleteTarget(this.targets.pk);
      this.targets = null;
    }

    this.queue = [];
    this.intro = [];
    this.introElapsed = 0;
    this.allocate(nextWidth, nextHeight);

    return true;
  }

  clear(): void {
    const gl = this.gl;
    const targets = this.targets;

    if (!targets) {
      return;
    }

    for (const target of [targets.a, targets.b, targets.ray]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private aspect(): number {
    if (this.simHeight <= 0) {
      return 1;
    }

    return this.simWidth / this.simHeight;
  }

  spawn(xNorm: number, yNorm: number): void {
    this.queue.push(
      createDrop(
        xNorm,
        yNorm,
        this.simHeight,
        this.palette.pigments,
        this.params,
      ),
    );
  }

  seed(): void {
    this.intro = createIntroDrops(this.aspect());
    this.introElapsed = 0;
  }

  private drawRays(drop: Drop | null): void {
    const gl = this.gl;
    const targets = this.targets;

    if (!targets) {
      return;
    }

    const params = this.params;

    gl.viewport(0, 0, this.simWidth, this.simHeight);
    gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets.ray.framebuffer);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ZERO, gl.SRC_ALPHA);
    gl.useProgram(this.decayPass.program);
    gl.uniform1f(uniform(gl, this.decayPass, "uK"), 0.997 ** params.ts);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (drop && params.ray > 0) {
      const ray = this.rayPass;

      gl.blendEquation(gl.MAX);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(ray.program);
      const u = (name: string) => uniform(gl, ray, name);

      gl.uniform2f(u("uC"), drop.x, drop.y);
      gl.uniform1f(u("uRm"), drop.Rm);
      gl.uniform1f(u("uSeed"), drop.sd);
      gl.uniform1f(u("uRay"), params.ray * this.palette.rayScale);
      gl.uniform1f(u("uDen"), params.rayd);
      gl.uniform1f(u("uR0"), drop.r);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
  }

  private runSimulation(
    steps: number,
    drop: Drop | null,
    dtSeconds: number,
  ): void {
    const gl = this.gl;
    const targets = this.targets;

    if (!targets || steps <= 0) {
      return;
    }

    const params = this.params;
    const pass = this.updatePass;
    const u = (name: string) => uniform(gl, pass, name);
    const compaction = Math.min(1, (0.22 / params.smax) ** 2);

    this.updatePermeability();
    gl.viewport(0, 0, this.simWidth, this.simHeight);
    gl.disable(gl.BLEND);
    gl.useProgram(pass.program);
    gl.uniform2f(u("uSz"), this.simWidth, this.simHeight);
    gl.uniform1f(u("uRate"), WATER_RATE * FLOW_SCALE);
    gl.uniform1f(u("uEvap"), params.evap * compaction * FLOW_SCALE);
    gl.uniform1f(
      u("uFade"),
      1 - 2 ** ((-dtSeconds * params.ts) / params.fadeT / Math.max(steps, 1)),
    );
    gl.uniform1f(u("uAni"), params.ani);
    gl.uniform1f(u("uMob"), params.mob);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targets.pk.texture);
    gl.uniform1i(u("uPK"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u("uS"), 0);

    let source = targets.a;
    let destination = targets.b;

    for (let step = 0; step < steps; step += 1) {
      if (step === 0 && drop) {
        gl.uniform4f(u("uDrop"), drop.x, drop.y, drop.r, drop.A);
        gl.uniform2f(u("uDB"), drop.x + drop.dx, drop.y + drop.dy);
        gl.uniform3f(u("uCa"), drop.ca[0], drop.ca[1], drop.ca[2]);
        gl.uniform3f(u("uCb"), drop.cb[0], drop.cb[1], drop.cb[2]);
      } else if (step === (drop ? 1 : 0)) {
        gl.uniform4f(u("uDrop"), 0, 0, 1, 0);
      }

      gl.bindTexture(gl.TEXTURE_2D, source.texture);
      gl.bindFramebuffer(gl.FRAMEBUFFER, destination.framebuffer);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const swap = source;

      source = destination;
      destination = swap;
    }

    targets.a = source;
    targets.b = destination;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private drawDisplay(): void {
    const gl = this.gl;
    const targets = this.targets;

    if (!targets) {
      return;
    }

    const pass = this.displayPass;
    const params = this.params;
    const palette = this.palette;
    const u = (name: string) => uniform(gl, pass, name);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.viewportWidth, this.viewportHeight);
    gl.disable(gl.BLEND);
    gl.useProgram(pass.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, targets.a.texture);
    gl.uniform1i(u("uS"), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targets.paper.texture);
    gl.uniform1i(u("uP"), 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u("uSz"), this.simWidth, this.simHeight);
    gl.uniform2f(u("uRes"), this.viewportWidth, this.viewportHeight);
    gl.uniform1f(u("uThr"), params.thr);
    gl.uniform1f(u("uInt"), params.int);
    gl.uniform1f(u("uGrain"), params.grain * palette.grainScale);
    gl.uniform1f(u("uFib"), params.fib);
    gl.uniform1f(u("uMin"), params.min);
    gl.uniform1f(u("uFL"), params.fl);
    gl.uniform1f(u("uOp"), params.op);
    gl.uniform1f(u("uSoft"), params.soft);
    gl.uniform3f(
      u("uPaper"),
      palette.paperRgb[0],
      palette.paperRgb[1],
      palette.paperRgb[2],
    );
    gl.uniform1f(u("uDark"), palette.dark ? 1 : 0);
    gl.uniform1f(u("uWash"), palette.washOpacity);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  renderFrame(dtSeconds: number): void {
    if (this.disposed || !this.targets) {
      return;
    }

    const dt = Math.min(Math.max(dtSeconds, 0), MAX_FRAME_DELTA);
    const params = this.params;
    const scheduled = scheduleSteps(
      this.accumulator,
      dt,
      this.stepsPerSecond,
      this.maxSteps,
    );
    const steps = scheduled.steps;

    this.accumulator = scheduled.accumulator;

    const advanced = advanceDropScheduler(this.scheduler, dt, params);

    this.scheduler = advanced.state;

    this.introElapsed += dt;

    while (this.intro.length > 0 && this.intro[0].at <= this.introElapsed) {
      const spec = this.intro.shift();

      if (spec) {
        this.spawn(spec.xNorm, spec.yNorm);
      }
    }

    if (advanced.drop) {
      this.spawn(Math.random() * this.aspect(), Math.random());
    }

    const drop = steps > 0 ? (this.queue.shift() ?? null) : null;

    this.drawRays(drop);
    this.runSimulation(steps, drop, dt);
    this.drawDisplay();
  }

  // Reduced motion: one static frame with seeded drops pre-simulated once.
  drawStatic(): void {
    if (this.disposed || !this.targets) {
      return;
    }

    const aspect = this.aspect();

    this.clear();

    for (const spec of STATIC_DROPS) {
      const drop = createDrop(
        spec.x * aspect,
        spec.y,
        this.simHeight,
        this.palette.pigments,
        this.params,
      );

      this.drawRays(drop);
      this.runSimulation(
        STATIC_SIMULATION_STEPS,
        drop,
        STATIC_SIMULATION_STEPS / 60,
      );
    }

    this.drawDisplay();
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    const gl = this.gl;

    if (this.targets) {
      this.deleteTarget(this.targets.a);
      this.deleteTarget(this.targets.b);
      this.deleteTarget(this.targets.paper);
      this.deleteTarget(this.targets.ray);
      this.deleteTarget(this.targets.pkBase);
      this.deleteTarget(this.targets.pk);
      this.targets = null;
    }

    for (const info of this.programs) {
      gl.deleteProgram(info.program);
    }

    this.queue = [];
    this.intro = [];
  }
}
