import * as T from 'three'

// One indexed, vertex-painted surface per moving joint. All coordinates in a
// stroke are local to that bone. The same drawing functions feed both cameras.
const circle = new Map()
const spin = new T.Matrix4()
const tint = new T.Color()
const angle = new T.Euler(0, 0, 0, 'YXZ')
const signedPow = (x, a) => Math.sign(x) * Math.pow(Math.abs(x), a)
function rim(n, square = false) {
  const id = square ? -n : n
  if (!circle.has(id)) {
    circle.set(
      id,
      Array.from({ length: n }, (_, i) => {
        const a = (i * Math.PI * 2) / n
        return [Math.cos(a), Math.sin(a)].map((v) =>
          Math.abs(v) < 1e-6 ? 0 : square ? signedPow(v, 0.46) : v,
        )
      }),
    )
  }
  return circle.get(id)
}

export function sculpt(compact=false) {
  const xyz = [],
    rgb = [],
    faces = []
  const vertex = (x, y, z) => {
    xyz.push(x, y, z)
    rgb.push(tint.r, tint.g, tint.b)
  }
  // Rings run from foot to crown. Seal both ends for a complete silhouette
  // when a weapon or face is viewed edge-on.
  function connect(first, n, count) {
    for (let j = 1; j < count; j++) {
      const i = first + (j - 1) * n
      for (let k = 0; k < n; k++) {
        const a = i + k,
          b = i + ((k + 1) % n)
        faces.push(a, a + n, b, b, a + n, b + n)
      }
    }
    const last = first + n * (count - 1)
    for (let k = 1; k < n - 1; k++) faces.push(first, first + k, first + k + 1, last, last + k + 1, last + k)
  }
  const solid =
    (square) =>
    (x, y, z, w, h, d, color, yaw = 0, pitch = 0, roll = 0) => {
      const r = Math.max(w, h, d)
      const n = square ? 8 : compact ? (r<.4?6:10) : r < 0.14 ? 8 : r < 0.4 ? 12 : 16
      const rings = square ? 4 : n / 2 + 1
      const edge = rim(n, square)
      const m = spin.makeRotationFromEuler(angle.set(pitch, yaw, roll)).elements
      const first = xyz.length / 3
      tint.set(color)
      for (let j = 0; j < rings; j++) {
        const t = (j / (rings - 1) - 0.5) * Math.PI
        const scale = square ? (j === 0 || j === 3 ? 0.72 : 1) : Math.max(0.003, Math.cos(t))
        const v = (square ? [-1, -0.68, 0.68, 1][j] : Math.sin(t)) * h * 0.5
        for (const [ca, sa] of edge) {
          const u = ca * w * 0.5 * scale,
            q = sa * d * 0.5 * scale
          vertex(
            x + u * m[0] + v * m[4] + q * m[8],
            y + u * m[1] + v * m[5] + q * m[9],
            z + u * m[2] + v * m[6] + q * m[10],
          )
        }
      }
      connect(first, n, rings)
    }
  const draw = solid(true)
  draw.oval = solid(false)
  draw.loft = (color, rows, n = 12) => {
    if(compact)n=Math.min(8,n)
    const first = xyz.length / 3
    for (const [y, rx, rz, x = 0, z = 0, c = color] of rows) {
      tint.set(c)
      for (const [a, b] of rim(n)) vertex(x + rx * a, y, z + rz * b)
    }
    connect(first, n, rows.length)
  }
  // A tube follows a Catmull-Rom centreline. Transport the lateral axis
  // through changes of direction so a curved lock keeps its edge.
  draw.flow = (color, path, n = 9) => {
    const first = xyz.length / 3
    if(compact)n=Math.min(6,n)
    const pts = []
    for (let i = 0; i < path.length; i++) {
      const p = path[i]
      pts.push(p)
      if (path.length <= 2 || i === path.length - 1) continue
      const a = path[i - 1] || p,
        b = path[i + 1],
        c = path[i + 2] || b
      const mid = []
      for (let k = 0; k < 3; k++) mid.push((9 * (p[k] + b[k]) - a[k] - c[k]) / 16)
      mid.push((p[3] + b[3]) * 0.5, ((p[4] ?? p[3]) + (b[4] ?? b[3])) * 0.5)
      pts.push(mid)
    }
    tint.set(color)
    const axis = new T.Vector3(),
      wide = new T.Vector3(),
      deep = new T.Vector3()
    for (let i = 0; i < pts.length; i++) {
      const [x, y, z, r, d = r] = pts[i]
      const p = pts[i - 1] || pts[i],
        q = pts[i + 1] || pts[i]
      axis.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize()
      if (!axis.lengthSq()) axis.y = 1
      if (i === 0 || Math.abs(axis.dot(wide)) > 0.995) {
        if (Math.abs(axis.z) > 0.995) wide.set(1, 0, 0)
        else wide.set(axis.y, -axis.x, 0)
      }
      wide.addScaledVector(axis, -wide.dot(axis)).normalize()
      deep.crossVectors(wide, axis)
      for (const [a, b] of rim(n)) {
        const u = a * Math.max(r, 0.0007),
          v = b * Math.max(d, 0.0007)
        vertex(x + u * wide.x + v * deep.x, y + u * wide.y + v * deep.y, z + u * wide.z + v * deep.z)
      }
    }
    connect(first, n, pts.length)
  }
  draw.data = { xyz, rgb, faces }
  draw.geometry = () => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    if (draw.nock) g.userData.nock=draw.nock
    g.setIndex(faces)
    g.computeVertexNormals()
    return g
  }
  return draw
}

// The same cool reflected shadow and warm light planes as regional scenery.
export const painted = new T.ShaderMaterial({
  vertexColors: true,
  vertexShader: `
    varying vec3 dye, direction;
    void main() {
      dye=color;
      vec4 point=vec4(position,1.);
      vec3 normalLocal=normal;
      #ifdef USE_INSTANCING
        point=instanceMatrix*point;
        mat3 basis=mat3(instanceMatrix);
        normalLocal=basis*(normal/max(vec3(.000001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
      #endif
      direction=normalMatrix*normalLocal;

      gl_Position=projectionMatrix*modelViewMatrix*point;
    }
  `,
  fragmentShader: `
    varying vec3 dye, direction;
    void main(){
      vec3 n=normalize(direction);
      float key=dot(n,normalize(vec3(-.59,.74,.4)));
      float light=.45*smoothstep(-.29,-.16,key)+.32*smoothstep(.19,.27,key)+.23*smoothstep(.63,.69,key);
      vec3 lit=dye*mix(vec3(.25,.31,.46),vec3(1.26,1.12,.94),light);
      lit+=vec3(.006,.011,.021)*(1.-light);
      lit=mix(vec3(.009,.023,.039),lit,smoothstep(.02,.28,n.z)*.83+.17);
      gl_FragColor=vec4(lit,1.);
      #include <colorspace_fragment>
    }
  `,
})
export function paintedPart(parent, build,compact=false) {
  const b = sculpt(compact)
  build(b)
  const part = new T.Mesh(b.geometry(), painted)
  parent.add(part)
  return part
}
