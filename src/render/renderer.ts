type V3 = [number, number, number];

const vertexShader = `#version 300 es
in vec3 aPosition;
uniform mat4 uMVP;
void main(){ gl_Position = uMVP * vec4(aPosition, 1.0); }`;
const fragmentShader = `#version 300 es
precision highp float;
uniform vec3 uColor;
out vec4 outColor;
void main(){ outColor = vec4(uColor, 1.0); }`;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Could not create WebGL shader');
  gl.shaderSource(shader, source); gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader compilation failed');
  return shader;
}
function matMul(a: number[], b: number[]): number[] {
  const out = new Array<number>(16).fill(0);
  for (let c=0;c<4;c++) for (let r=0;r<4;r++) for (let k=0;k<4;k++) out[c*4+r] += a[k*4+r]*b[c*4+k];
  return out;
}
function perspective(fov: number, aspect: number, near: number, far: number): number[] {
  const f=1/Math.tan(fov/2), nf=1/(near-far);
  return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0];
}
function rotateX(a: number): number[] { const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
function rotateY(a: number): number[] { const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }
function translate(x:number,y:number,z:number): number[] { return [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]; }
function scale(x:number,y:number,z:number): number[] { return [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]; }
function box(w:number,h:number,d:number): number[] {
  const x=w/2,y=h/2,z=d/2;
  return [
    -x,-y,z, x,-y,z, x,y,z, -x,-y,z, x,y,z, -x,y,z,
    x,-y,-z, -x,-y,-z, -x,y,-z, x,-y,-z, -x,y,-z, x,y,-z,
    -x,-y,-z, -x,-y,z, -x,y,z, -x,-y,-z, -x,y,z, -x,y,-z,
    x,-y,z, x,-y,-z, x,y,-z, x,-y,z, x,y,-z, x,y,z,
    -x,y,z, x,y,z, x,y,-z, -x,y,z, x,y,-z, -x,y,-z,
    -x,-y,-z, x,-y,-z, x,-y,z, -x,-y,-z, x,-y,z, -x,-y,z
  ];
}
function cylinder(radius:number, depth:number, segments=48): number[] {
  const v:number[]=[];
  for(let i=0;i<segments;i++){
    const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;
    const x1=Math.cos(a)*radius,z1=Math.sin(a)*radius,x2=Math.cos(b)*radius,z2=Math.sin(b)*radius;
    v.push(x1,-depth/2,z1,x2,-depth/2,z2,x2,depth/2,z2, x1,-depth/2,z1,x2,depth/2,z2,x1,depth/2,z1);
    v.push(0,-depth/2,0,x2,-depth/2,z2,x1,-depth/2,z1, 0,depth/2,0,x1,depth/2,z1,x2,depth/2,z2);
  }
  return v;
}

export class MachineRenderer {
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private buffer: WebGLBuffer;
  private position: number;
  private mvp: WebGLUniformLocation;
  private color: WebGLUniformLocation;
  private rotation = { x: -0.28, y: 0.58 };
  private zoom = 1;
  private dragging = false;
  private last = {x:0,y:0};
  private raf = 0;
  private running = true;
  private start = performance.now();
  private machineId: string;

  constructor(private canvas: HTMLCanvasElement, machineId: string, accent: string) {
    this.machineId=machineId;
    const gl=canvas.getContext('webgl2', { antialias:true, alpha:false });
    if(!gl) throw new Error('WebGL2 is not available in this browser.');
    this.gl=gl;
    const program=gl.createProgram(); if(!program) throw new Error('Could not create WebGL program');
    gl.attachShader(program,compile(gl,gl.VERTEX_SHADER,vertexShader));
    gl.attachShader(program,compile(gl,gl.FRAGMENT_SHADER,fragmentShader)); gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)||'Program link failed');
    this.program=program; this.position=gl.getAttribLocation(program,'aPosition');
    const mvp=gl.getUniformLocation(program,'uMVP'), color=gl.getUniformLocation(program,'uColor');
    if(!mvp||!color) throw new Error('Shader uniforms unavailable'); this.mvp=mvp; this.color=color;
    const buffer=gl.createBuffer(); if(!buffer) throw new Error('Could not create WebGL buffer'); this.buffer=buffer;
    const rgb=this.hex(accent); this.accent=rgb;
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0.055,0.065,0.07,1);
    this.bindInput(); this.resize(); this.draw();
  }
  private accent: V3;
  private hex(value:string): V3 { const n=parseInt(value.replace('#',''),16); return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255]; }
  private bindInput(): void {
    this.canvas.addEventListener('pointerdown',e=>{this.dragging=true;this.last={x:e.clientX,y:e.clientY};this.canvas.setPointerCapture(e.pointerId);});
    this.canvas.addEventListener('pointermove',e=>{if(!this.dragging)return;this.rotation.y+=(e.clientX-this.last.x)*0.008;this.rotation.x+=(e.clientY-this.last.y)*0.008;this.last={x:e.clientX,y:e.clientY};});
    this.canvas.addEventListener('pointerup',()=>this.dragging=false);
    this.canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoom=Math.max(0.65,Math.min(1.8,this.zoom+(e.deltaY>0?-0.06:0.06)));},{passive:false});
    window.addEventListener('resize',()=>this.resize());
  }
  setRunning(value:boolean):void { this.running=value; if(value)this.start=performance.now()-(this.elapsed*1000); }
  private elapsed=0;
  private resize():void { const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.floor(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(this.canvas.clientHeight*dpr)); if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;} this.gl.viewport(0,0,w,h); }
  private drawMesh(vertices:number[], color:V3, model:number[], projection:number[]):void {
    const gl=this.gl; gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STREAM_DRAW);
    gl.enableVertexAttribArray(this.position); gl.vertexAttribPointer(this.position,3,gl.FLOAT,false,0,0);
    gl.uniformMatrix4fv(this.mvp,false,new Float32Array(matMul(projection,model))); gl.uniform3fv(this.color,new Float32Array(color)); gl.drawArrays(gl.TRIANGLES,0,vertices.length/3);
  }
  private draw():void {
    const gl=this.gl; gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.useProgram(this.program);
    if(this.running){this.elapsed=(performance.now()-this.start)/1000;}
    const aspect=this.canvas.width/Math.max(1,this.canvas.height),p=perspective(0.78,aspect,0.1,100);
    const view=matMul(translate(0,0,-7.2/this.zoom),matMul(rotateX(this.rotation.x),rotateY(this.rotation.y)));
    const base=(x:number,y:number,z:number,sx:number,sy:number,sz:number)=>matMul(view,matMul(translate(x,y,z),scale(sx,sy,sz)));
    const dark:V3=[0.18,0.21,0.22], steel:V3=[0.48,0.55,0.55], light:V3=[0.72,0.75,0.71];
    this.drawMesh(box(4.4,.16,2.5),[.12,.15,.16],base(0,-1.35,0,1,1,1),p);
    this.drawMesh(box(3.5,.12,1.8),dark,base(0,-1.21,0,1,1,1),p);
    if(this.machineId==='computer'||this.machineId==='television'){
      this.drawMesh(box(2.25,2.65,.42),dark,base(0,.1,0,1,1,1),p);
      this.drawMesh(box(1.72,2.08,.08),this.accent,base(0,.12,.26,1,1,1),p);
      this.drawMesh(box(1.45,.08,.09),light,base(0,-.9,.33,1,1,1),p);
      if(this.machineId==='computer') for(let i=0;i<3;i++) this.drawMesh(cylinder(.32,.1),steel,matMul(base(-.65+i*.65,-.2,.42,1,1,1),rotateX(Math.PI/2)),p);
    } else {
      const angle=this.elapsed*(this.machineId==='steam-engine'?1.3:2.2);
      this.drawMesh(box(2.7,1.45,1.45),[.16,.19,.2],base(0,-.15,0,1,1,1),p);
      this.drawMesh(box(2.35,1.12,1.16),[.22,.26,.26],base(0,-.15,.08,1,1,1),p);
      const count=this.machineId==='gearbox'?3:4;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*.64;
        const r=this.machineId==='gearbox'?(i%2?.43:.58):.43;
        const spin=angle*(i%2?-1:1)*(this.machineId==='gearbox'?1.3:1);
        const model=matMul(base(x,.03,.75,r*2,r*2,.16),matMul(this.rotateZ(spin),scale(1,1,1)));
        this.drawMesh(cylinder(r,.16,40),i%2?steel:this.accent,model,p);
        this.drawMesh(cylinder(.105,.2,24),light,base(x,.03,.75,.22,.22,.22),p);
      }
      this.drawMesh(cylinder(.11,3.0),light,matMul(base(0,.05,.0,1,1,1),rotateX(Math.PI/2)),p);
      this.drawMesh(box(2.8,.12,.12),this.accent,base(0,.92,0,1,1,1),p);
      if(this.machineId==='piston-engine'||this.machineId==='steam-engine'){
        for(let i=0;i<2;i++) this.drawMesh(box(.32,.95,.32),this.accent,base(-.72+i*1.44,.8,0,1,1,1),p);
      }
    }
    this.raf=requestAnimationFrame(()=>this.draw());
  }
  private rotateZ(a:number):number[] { const c=Math.cos(a),s=Math.sin(a); return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]; }
  resetView():void { this.rotation={x:-0.28,y:0.58}; this.zoom=1; }
  destroy():void { cancelAnimationFrame(this.raf); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
