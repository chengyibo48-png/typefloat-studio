import * as THREE from 'three';
import {cssFont,stroke,block} from './faces.js';

// Only the flattened outlines are cached. Each flying sweet owns its meshes
// and materials, so a caller can dispose a complete flight independently.
const outlines = new Map();
const em = 144;
let ctx;

function raster(text,pal) {
  if (!ctx) {
    const canvas = document.createElement('canvas');
    canvas.width = em * 2;
    canvas.height = em * 2;
    ctx = canvas.getContext('2d', {willReadFrequently: true});
  }
  const W = ctx.canvas.width;
  ctx.clearRect(0, 0, W, W);
  const emoji = /[\p{Extended_Pictographic}\uFE0F\u20E3\u{1F1E6}-\u{1F1FF}]/u.test(text);
  ctx.font = cssFont(pal,em,emoji);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const metrics = ctx.measureText(text);
  const shift = ((metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) || em * .72) / 2;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle='#fff'; ctx.lineJoin='round';ctx.lineWidth=em*stroke[pal];ctx.strokeText(text,W/2,W/2+shift,W-24);
  ctx.fillText(text, W / 2, W / 2 + shift, W - 24);
  const image = ctx.getImageData(0, 0, W, W).data;
  let x0 = W, y0 = W, x1 = -1, y1 = -1;
  for (let i = 3, j = 0; i < image.length; i += 4, j++) {
    if (image[i] < 128) continue;
    const x = j % W, y = Math.floor(j / W);
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 < x0) return null;
  const width = x1 - x0 + 1, height = y1 - y0 + 1;
  const w = width + 12, h = height + 12, a = new Uint8Array(w * h);
  for (let y = 3; y < h - 3; y++) {
    const sy = y + y0 - 6;
    if (sy < 0 || sy >= W) continue;
    for (let x = 3; x < w - 3; x++) {
      const sx = x + x0 - 6;
      if (sx >= 0 && sx < W) a[y*w+x] = image[(sy*W+sx)*4+3];
    }
  }
  // A single horizontal Chinese stroke should never turn into a giant wall.
  // Punctuation keeps its typographic size; narrow Latin capitals stay tall.
  const isMark = !emoji && !/[\p{L}\p{N}]/u.test(text);
  const scale = 1 / Math.max(height, width / (emoji ? 1.12 : 1.18),
    em * (isMark ? .88 : /\p{Script=Han}/u.test(text) ? .79 : .61));
  return {a,w,h,scale};
}

// A two-pixel rounded outline for the milk layer. Dilating the mask first
// closes narrow counters cleanly where an offset polygon would self-intersect.
function creamMask(a,w,h) {
  const b = new Uint8Array(a.length), c = new Uint8Array(a.length);
  for (let i = w+1; i < a.length-w-1; i++) {
    b[i] = Math.max(a[i],a[i-1],a[i+1],a[i-w],a[i+w],
      a[i-w-1],a[i-w+1],a[i+w-1],a[i+w+1]);
  }
  for (let i = w+1; i < h*w-w-1; i++)
    c[i] = Math.max(b[i],b[i-1],b[i+1],b[i-w],b[i+w]);
  return c;
}

// Closed Douglas–Peucker simplification. A short low-pass filter removes
// staircase noise but preserves islands as small as the dot on an 'i'.
function simplify(points) {
  const n = points.length;
  const smooth = points.map((p,i) => {
    const prev = points[(i+n-1)%n], next = points[(i+1)%n];
    return new THREE.Vector2((prev.x+2*p.x+next.x)/4,(prev.y+2*p.y+next.y)/4);
  });
  let split = 1;
  for (let i = 2; i < n; i++)
    if (smooth[0].distanceToSquared(smooth[i]) > smooth[0].distanceToSquared(smooth[split])) split=i;
  smooth.push(smooth[0]);
  const out = [];
  const tolerance = n < 32 ? .32 : .66;
  function range(l,r) {
    const a=smooth[l], b=smooth[r], dx=b.x-a.x, dy=b.y-a.y, len=dx*dx+dy*dy || 1;
    let pivot = -1, max = tolerance*tolerance;
    for (let i=l+1; i<r; i++) {
      const x=smooth[i].x-a.x, y=smooth[i].y-a.y;
      const t=Math.max(0,Math.min(1,(x*dx+y*dy)/len));
      const d=(x-t*dx)**2+(y-t*dy)**2;
      if (d > max) { max=d; pivot=i; }
    }
    if (pivot < 0) out.push(a);
    else { range(l,pivot); range(pivot,r); }
  }
  range(0,split);
  range(split,n);
  return out;
}

function contains(loop,p) {
  let inside=false;
  for (let i=0,j=loop.length-1; i<loop.length; j=i++) {
    const u=loop[i],v=loop[j];
    if ((u.y>p.y)!==(v.y>p.y) && p.x < (v.x-u.x)*(p.y-u.y)/(v.y-u.y)+u.x) inside=!inside;
  }
  return inside;
}

function trace(a,w,h,scale) {
  // Marching squares. Horizontal and vertical edges have canonical integer
  // IDs; interpolation uses the original anti-aliased alpha, not pixel boxes.
  const nodes=new Map();
  function edge(id) {
    let p=nodes.get(id);
    if (p) return p;
    const i=id>>1, vertical=id&1, d=vertical ? w : 1;
    const t=(127.5-a[i])/(a[i+d]-a[i]);
    p={x:i%w+(vertical ? 0 : t),y:Math.floor(i/w)+(vertical ? t : 0),links:[]};
    nodes.set(id,p);
    return p;
  }
  function join(i,j) {
    const p=edge(i),q=edge(j);
    p.links.push(q); q.links.push(p);
  }
  for (let y=0; y<h-1; y++) for (let x=0; x<w-1; x++) {
    const i=y*w+x, tl=a[i],tr=a[i+1],br=a[i+w+1],bl=a[i+w];
    const mask=(tl>>7)|((tr>>7)<<1)|((br>>7)<<2)|((bl>>7)<<3);
    if (!mask || mask===15) continue;
    const t=i*2, r=t+3, b=t+w*2, l=t+1;
    switch(mask) {
      case 1: case 14: join(t,l); break;
      case 2: case 13: join(t,r); break;
      case 3: case 12: join(l,r); break;
      case 4: case 11: join(r,b); break;
      case 6: case 9: join(t,b); break;
      case 7: case 8: join(l,b); break;
      default:
        if ((mask===5)===(tl+tr+bl+br>=510)) {join(t,r); join(b,l);}
        else {join(t,l); join(r,b);}
    }
  }
  const loops=[];
  for (const start of nodes.values()) {
    if (start.seen) continue;
    let p=start,prev=null;
    const raw=[];
    while (p && !p.seen) {
      p.seen=true; raw.push(p);
      const next=p.links[0]===prev ? p.links[1] : p.links[0];
      prev=p; p=next;
    }
    if (p!==start || raw.length<5) continue;
    const pts=simplify(raw);
    const area=THREE.ShapeUtils.area(pts);
    if (pts.length<3 || Math.abs(area)<2) continue;
    for (const v of pts) v.set((v.x-(w-1)/2)*scale,((h-1)/2-v.y)*scale);
    loops.push({pts,area:Math.abs(area)});
  }
  // Nesting parity handles multiple detached radicals, holes and islands
  // inside holes (e.g. 回). Winding is made explicit for THREE's bevels.
  loops.sort((a,b)=>b.area-a.area);
  const shapes=[];
  for (let i=0; i<loops.length; i++) {
    const loop=loops[i];
    let parent;
    for (let j=i-1; j>=0; j--) if (contains(loops[j].pts,loop.pts[0])) { parent=loops[j]; break; }
    loop.hole=!!parent && !parent.hole;
    if (THREE.ShapeUtils.isClockWise(loop.pts)===loop.hole) loop.pts.reverse();
    if (loop.hole) parent.shape.holes.push(new THREE.Path(loop.pts));
    else { loop.shape=new THREE.Shape(loop.pts); shapes.push(loop.shape); }
  }
  return shapes;
}

function circle(r) {
  const s=new THREE.Shape();
  s.absarc(0,0,r,0,2*Math.PI,true);
  return [s];
}

function profiles(text,pal) {
  const id=pal+"-"+text;
  if (outlines.has(id)) return outlines.get(id);
  const data=text.trim() ? raster(text,pal) : null;
  let face,cream;
  if (data) {
    const {a,w,h,scale}=data;
    face=trace(a,w,h,scale);
    cream=trace(creamMask(a,w,h),w,h,scale);
  }
  if (!face?.length) {face=circle(.115); cream=circle(.135);}
  const result={face,cream:cream?.length ? cream : face};
  if (outlines.size>=64) outlines.delete(outlines.keys().next().value);
  outlines.set(id,result);
  return result;
}

export function glyph(char,height=1,color=0xfc5871,compact=false,pal=0) {
  const text=String(char ?? '');
  const {face,cream}=profiles(text,pal);
  const size=Number.isFinite(height) && height>0 ? height : 1;
  const tint=new THREE.Color(color);
  const group=new THREE.Group();
  group.name='字粒 · '+text;
  function layer(name,shapes,z0,z1,bevel,paint,roughness,coat) {
    if(compact)bevel=0;
    const geometry=new THREE.ExtrudeGeometry(shapes,{
      steps:1,curveSegments:12,depth:z1-z0-2*bevel,
      bevelEnabled:!compact,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel*.58
    });
    geometry.translate(0,0,z0+bevel);
    if(/^\p{Script=Han}/u.test(text)){
       // A slightly forward-running postal face, slanted tracing type, upright sober photographic lettering
       const lean=[.043,0,.018,-.049,0,.092,0,-.016,.025,.106,-.022,.038][pal]
       geometry.applyMatrix4(new THREE.Matrix4().set(1,lean,0,0,0,1,0,0,0,0,1,0,0,0,0,1))
    }
    geometry.scale(size*block[pal],size,size*([.87,.67,.93,.84,.53,.56,.55,.59,.72,.56,.95,.88][pal]));
    const material=new THREE.MeshPhysicalMaterial({
      color:paint,metalness:.035,roughness,clearcoat:coat,clearcoatRoughness:.18
    });
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  layer('底层侧壁',face,-.13,-.005,.012,tint.r>tint.g ? 0xb72954 : 0x175568,.285,.29);
  layer('字缘',cream,-.010,.058,.009,0xfff2d9,.23,.35);
  layer('印刷面',face,.053,.13,.014,tint,.195,.57);
  // Centre the finished geometry, including the icing and the rounded rim.
  // Do not scale up the deliberately shorter punctuation and fallback dot.
  const box=new THREE.Box3().setFromObject(group);
  const mid=box.getCenter(new THREE.Vector3());
  const fit=Math.min(1,size/(box.max.y-box.min.y));
  for (const {geometry} of group.children) {
    geometry.translate(-mid.x,-mid.y,-mid.z);
    geometry.scale(fit,fit,1);
  }
  return group;
}
