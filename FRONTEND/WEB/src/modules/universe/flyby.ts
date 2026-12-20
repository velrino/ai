import { loadEarth } from "@/shared/experience/camera";
import type { Painter } from "@/shared/experience/use-canvas";

const vertex = `#version 300 es
void main(){
 gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
uniform vec2 size, pointer, destination;
uniform sampler2D atlas;
uniform bool mapped;
uniform float time, progress, body;
out vec4 pixel;
float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(mix(hash(a),hash(a+vec3(1,0,0)),b.x),mix(hash(a+vec3(0,1,0)),hash(a+vec3(1,1,0)),b.x),b.y),
 mix(mix(hash(a+vec3(0,0,1)),hash(a+vec3(1,0,1)),b.x),mix(hash(a+vec3(0,1,1)),hash(a+vec3(1)),b.x),b.y),b.z);
}
float fbm(vec3 p){
 float total=0.,weight=.54;
 for(int i=0;i<5;i++){total+=noise(p)*weight;p=p*2.12+7.1;weight*=.47;}
 return total;
}
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float id=body,offset=progress;
 bool mobile=size.x/size.y<1.02;
 vec2 center=mobile?vec2(.5,.69):vec2(.74,.51);
 float unit=mobile?min(size.x*.24,size.y*.127):min(size.x*.135,size.y*.231);
 center+=destination*smoothstep(.24,1.,offset);
 float radius=unit*(id==0.?1.:1.55)*exp(-3.02*progress);
 vec2 uv=(gl_FragCoord.xy-size*center)/radius;
 uv-=pointer*.15;
 uv=spin(-.38+pointer.x*.08)*uv;
 float r=length(uv);
 if(r>2.15){pixel=vec4(0.);return;}
 vec3 tint=id==0.?vec3(.96,.68,.39):id==1.?vec3(.94,.31,.125):id>=4.?vec3(.73,.7,.65):vec3(.18,.45,1.);
 vec3 sun=normalize(vec3(-.78,.42,.38));
 float rim=exp(-abs(r-1.)*5.);
 vec3 col=tint*rim*.36;
 float alpha=rim*.5;
 if(r<1.){
   vec3 n=vec3(uv,sqrt(1.-r*r));
   vec3 p=n;
   p.xz=spin(time*.075+offset*2.+pointer.x*.36)*p.xz;
   float cloud=fbm(p*5.);
   float lat=p.y+.04*cloud;
   float bands=fbm(vec3(lat*94.+cloud*.6,lat*14.,2.));
   vec3 base=mix(vec3(.49,.286,.12),vec3(1.16,.98,.71),bands*.85+.3*cloud);
   if(id==1.){
     float dirt=fbm(p*9.+cloud*3.);
     base=mix(vec3(.27,.115,.06),vec3(1.3,.52,.22),smoothstep(.29,.76,dirt));
     base=mix(base,vec3(1.,.9,.78),smoothstep(.93,1.04,abs(p.y)+cloud*.09));
   }
   if(id==2.)base=mix(vec3(.055,.14,.57),vec3(.41,.87,1.12),cloud*.65+bands*.3+.2*lat);
   if(id==3.){
     float land=fbm(p*3.+cloud*1.6);
     base=mix(vec3(.02,.2,.48)+.23*cloud,vec3(.23,.5,.26)+.18*cloud,smoothstep(.51,.53,land));
     if(mapped){
       vec2 st=vec2(.5+atan(p.x,p.z)/6.283185,.5-asin(clamp(p.y,-1.,1.))/3.14159);
       base=texture(atlas,st).rgb*1.26+vec3(.015,.065,.14);
     }
     base=mix(base,vec3(.99),smoothstep(.48,.73,fbm(p*9.+vec3(time*.02,0.,cloud))));
     base=mix(base,vec3(.93,.97,1.),smoothstep(.86,1.,abs(p.y)+cloud*.1));
     tint=vec3(.16,.65,1.);
   }
   if(id==4.)base=vec3(.86,.77,.66)*cloud;
   if(id==5.)base=vec3(1.,.73,.35)*(.44+cloud);
   if(id==6.)base=mix(vec3(.44,.22,.12),vec3(1.3,1.,.79),bands);
   if(id==7.)base=vec3(.33,.85,.91)*(.62+cloud*.5);
   float light=dot(n,sun);
   float edge=pow(1.-n.z,3.);
   col=base*(.065+1.22*pow(max(0.,light),.66)) + tint*edge*(.12+max(light,0.));
   if(id==3.)col+=vec3(.12,.46,1.)*(.34*pow(1.-n.z,1.7)+.68*pow(1.-n.z,8.))*smoothstep(-.4,.55,light);
   alpha=1.;
 }
 // Intersect the view ray with the tilted ring plane, then test for the planet's shadow.
 if(id==0.){
   float incline=.27+pointer.y*.1;
   vec3 q=vec3(uv,-uv.y/incline);
   float d=length(q);
   if(d>1.18&&d<2.09&&(r>=1.||q.z>sqrt(max(0.,1.-r*r)))){
     float density=.32+.55*noise(vec3(d*153.,0.,2.))+.1*sin(d*320.);
     density*=smoothstep(1.18,1.42,d)*(1.-smoothstep(2.05,2.09,d));
     density*=.12+.88*smoothstep(.014,.028,abs(d-1.81));
     float shadow=dot(q,sun)<0.?smoothstep(.92,1.03,length(cross(q,sun))):1.;
     vec3 ring=mix(vec3(.69,.43,.27),vec3(1.,.94,.82),noise(vec3(d*12.)))*(.14+.86*shadow);
     col=mix(col,ring,density);
     alpha=max(alpha,density);
   }
 }
 pixel=vec4(col,alpha*(1.-smoothstep(.74,.98,offset)));
}`;

export const flyby: Painter = (canvas, invalidate) => {
  const gl = canvas.getContext("webgl2", {
    premultipliedAlpha: false,
    depth: false,
    antialias: false,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind);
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
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const cancel = loadEarth((image) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform1i(uniform("mapped"), 1);
    invalidate();
  });
  const destination = uniform("destination");
  const size = uniform("size"),
    pointer = uniform("pointer"),
    clock = uniform("time"),
    position = uniform("progress"),
    body = uniform("body");
  return {
    draw({ x, y, time, progress }) {
      if (progress >= 1) {
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }
      const selected = canvas.parentElement!.querySelector<HTMLElement>(
        "[data-system] [aria-pressed=true]",
      )!;
      const system = selected.closest<HTMLElement>("[data-system]")!;
      gl.uniform2f(
        destination,
        (selected.offsetLeft - system.clientWidth / 2) / canvas.clientWidth,
        (system.clientHeight / 2 - selected.offsetTop) / canvas.clientHeight,
      );
      gl.uniform1f(body, Number(canvas.dataset.body));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(pointer, x, y);
      gl.uniform1f(clock, time);
      gl.uniform1f(position, progress);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "true";
    },
    dispose() {
      gl.deleteProgram(program);
      cancel();
      gl.deleteTexture(texture);
      delete canvas.dataset.ready;
    },
  };
};
