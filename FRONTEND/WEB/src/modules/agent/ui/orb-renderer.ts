const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(uv, 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform float time, energy, focus;
uniform vec2 pointer;

const vec3 navy = vec3(23,39,96)/255.;
const vec3 indigo = vec3(66,79,217)/255.;
const vec3 blue = vec3(18,100,255)/255.;
const vec3 cyan = vec3(0,204,255)/255.;
const vec3 crest = vec3(117,239,255)/255.;

mat2 rotate(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}

// Each ribbon has a sharp crest, a translucent skirt and a second reflected edge.
vec3 ribbon(vec2 p, float phase, vec3 tint) {
  float x = p.x;
  float y = .34*sin(x*3.6 + phase) + .12*sin(x*5. + time - phase);
  float w = .09 + .22*(.5+.5*cos(4.*x - phase));
  float d = p.y - y;
  float veil = exp(-abs(d)/w) * smoothstep(-.07,.01,d);
  float line = exp(-abs(d)*48.) + .32*exp(-abs(d-w)*64.);
  return tint*veil*.66 + vec3(.78,.97,1.)*line*.76;
}

void main(){
  float r = length(uv);
  float z = sqrt(max(0.,1.-r*r));
  vec2 p = uv*(1.3-.4*z);
  vec2 heart = vec2(.16*sin(time*1.1),.12*cos(time*1.4)) + pointer*.36;
  p -= heart;
  p = rotate(.22*sin(time*.7) + (.6+energy*2.)*z - .32*time)*p;
  float t = time*.95;
  vec3 c = mix(navy,indigo,z*.65);
  c = mix(c,blue,.72*smoothstep(-.7,.5,p.x-p.y));
  c += vec3(.27,.34,.62)*exp(-4.*length(uv-vec2(-.52,.6)));
  c += cyan*.86*exp(-3.8*length(uv-vec2(.49,-.68)));
  vec3 veil = ribbon(p,t,cyan) + ribbon(rotate(2.22)*p,-t*.82+2.,crest)*.82
            + ribbon(rotate(-1.96)*p,t*.63+4.3,vec3(.44,.52,1.))*.74;
  c *= .76+.24*z;
  c += veil*(.56+.34*z+.15*energy);
  float pulse = .5+.5*sin(time*2.6);
  c += vec3(.57,.96,1.)*(.54+.32*pulse+focus*.3+energy*.45)*exp(-dot(p,p)*12.);
  c += vec3(.48,.86,1.)*pow(1.-z,3.);
  c += vec3(.55,.75,1.)*exp(-abs(r-.925)*55.)*smoothstep(.2,1.,uv.y-uv.x*.5);
  color = vec4(c,1.);
}`;

export function renderOrb(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const time = uniform("time"),
    energy = uniform("energy"),
    pointer = uniform("pointer"),
    focus = uniform("focus");
  let frame = 0,
    last = 0,
    clock = 0,
    power = 0,
    hover = 0,
    x = 0,
    y = 0;
  let targetX = 0,
    targetY = 0,
    inside = false;
  function move(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    targetX = (2 * (event.clientX - rect.left)) / rect.width - 1;
    targetY = 1 - (2 * (event.clientY - rect.top)) / rect.height;
    inside = true;
  }
  function leave() {
    inside = false;
    targetX = targetY = 0;
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now - last < 32) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const phase = canvas.dataset.phase;
    const target =
      phase === "thinking"
        ? 1
        : phase === "reply"
          ? 0.52 + 0.2 * Math.sin(clock * 5)
          : 0;
    power += (target - power) * dt * 7;
    hover += (Number(inside) - hover) * dt * 8;
    x += (targetX - x) * dt * 8;
    y += (targetY - y) * dt * 8;
    clock += dt * (0.78 + power * 2.8 + hover * 0.48);
    gl.uniform1f(time, clock);
    gl.uniform1f(energy, power);
    gl.uniform1f(focus, hover);
    gl.uniform2f(pointer, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.opacity = "1";
  };
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  });
  observer.observe(canvas);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerleave", leave);
    gl.useProgram(null);
    gl.deleteProgram(program);
    if (!canvas.isConnected)
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.style.opacity = "0";
  };
}
