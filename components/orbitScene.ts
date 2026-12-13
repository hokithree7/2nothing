import {
  AdditiveBlending,
  BufferGeometry,
  BufferAttribute,
  Color,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Points,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'

export function mountSky(canvas: HTMLCanvasElement, host: HTMLElement) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!context) return
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  })
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 3000)
  camera.position.z = 1500
  const pointer = new Vector2()
  const drift = new Vector2()
  const wave = new Vector2()
  const field = new BufferGeometry()
  const coords = []
  let seed = 42
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  // Normalized positions keep the same patch of sky on resize.
  for (let i = 0; i < 1800; i++)
    coords.push(random() - 0.5, random() - 0.5, random())
  field.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(coords), 3),
  )
  const uniforms = {
    size: { value: new Vector2() },
    time: { value: 0 },
    origin: { value: wave },
    age: { value: 5 },
    offset: { value: drift },
    density: { value: 1 },
  }
  const dust = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: `
      uniform vec2 size, origin, offset;
      uniform float time, age, density;
      varying float glow, flash;
      void main() {
        float z = position.z;
        vec2 p = position.xy * (size + 64.) + offset * (4. + z*z*23.);
        p.y += sin(time*.18 + z*80.) * 5.;
        vec2 delta = p-origin;
        float d = length(delta);
        flash = (1.-smoothstep(0.,45.,abs(d-age*310.))) * (1.-smoothstep(.1,1.65,age));
        p += delta/max(1.,d)*flash*18.;
        glow = (.28+.72*pow(z,5.)) * (.8+.2*sin(time*1.4+z*321.));
        gl_PointSize = density * (1.4 + 3.2*pow(z,8.) + flash*5.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,-200.,1.);
      }`,
    fragmentShader: `
      varying float glow, flash;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        float alpha = 1.-smoothstep(.05,1.,r);
        gl_FragColor = vec4(mix(vec3(.65,.86,1.),vec3(1.,.83,.38),flash), alpha*(glow+flash));
      }`,
  })
  const stars = new Points(field, dust)
  stars.frustumCulled = false
  scene.add(stars)

  const planet = new Group()
  const globe = new Mesh(
    new SphereGeometry(1, 64, 40),
    new ShaderMaterial({
      vertexShader: `
      varying vec3 n;
      void main(){ n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float y=v.y+.23*v.x+.025*sin(v.x*5.);
        float bands=.52+.16*sin(y*19.)+.06*sin(y*48.)+.03*cos(y*113.);
        float sun=max(0.,dot(v, normalize(vec3(-.75,.65,.22))));
        vec3 col=mix(vec3(.025,.09,.15),vec3(.46,.87,.91),bands*sun);
        col+=vec3(.33,.86,1.)*pow(1.-max(v.z,0.),3.)*(.12+sun);
        gl_FragColor=vec4(col,1.);
      }`,
    }),
  )
  planet.add(globe)
  for (const [inner, outer, alpha] of [
    [1.18, 1.23, 0.54],
    [1.28, 1.69, 0.34],
    [1.72, 1.77, 0.75],
    [1.86, 1.87, 0.65],
  ]) {
    const ring = new Mesh(
      new RingGeometry(inner, outer, 160),
      new MeshBasicMaterial({
        color: 0x99d6e2,
        opacity: alpha,
        transparent: true,
        depthWrite: false,
      }),
    )
    ring.rotation.x = 1.31
    planet.add(ring)
  }
  planet.rotation.z = 0.31
  scene.add(planet)
  const tracks = new Group()
  const beacon = new Mesh(
    new SphereGeometry(3.5, 16, 12),
    new MeshBasicMaterial({ color: 0xffdc86 }),
  )
  tracks.add(beacon)
  const orbit = (a: number) => new Vector3(Math.cos(a), Math.sin(a), 0)
  const path = new BufferGeometry().setFromPoints(
    Array.from({ length: 257 }, (_, i) => orbit((i * Math.PI) / 128)),
  )
  for (const tilt of [0.24, 0.32]) {
    const line = new Line(
      path,
      new LineBasicMaterial({
        color: new Color(0x9bd9ef),
        transparent: true,
        opacity: tilt === 0.24 ? 0.16 : 0.075,
      }),
    )
    line.rotation.z = tilt
    tracks.add(line)
  }
  scene.add(tracks)
  const questions = host.classList.contains('q42-questions-header')
  if (questions) planet.visible = tracks.visible = false
  let spin = 1
  let w = 0,
    h = 0,
    frame = 0,
    last = 0,
    visible = false
  const lines = tracks.children.filter((child) => child instanceof Line)
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 1.5)
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    uniforms.density.value = ratio
    uniforms.size.value.set(w, h)
    field.setDrawRange(0, Math.min(1800, Math.round((w * h) / 670)))
    Object.assign(camera, {
      left: -w / 2,
      right: w / 2,
      top: h / 2,
      bottom: -h / 2,
    })
    camera.updateProjectionMatrix()

    for (const line of lines) line.scale.set(w * 0.56, h * 0.31, 1)
  }
  const observer = new ResizeObserver(resize)
  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    if (now - last < 32) return
    const dt = Math.min(0.08, (now - last) / 1000)
    last = now
    uniforms.time.value += dt
    uniforms.age.value += dt
    drift.lerp(pointer, 0.09)
    if (questions) {
      renderer.render(scene, camera)
      return
    }
    const t = uniforms.time.value
    const small = w < 768
    const altitude = small ? 0.278 : w <= 1000 ? 0.365 : 0.31
    planet.position.set(
      w * (small ? 0.34 : -0.35) + drift.x * (small ? 5 : 14),
      h * altitude + Math.sin(t * 0.38) * 3 + drift.y * (small ? 3 : 10),
      0,
    )
    spin = Math.min(1, spin + dt / 1.35)
    planet.rotation.z =
      0.31 +
      Math.sin(t * 0.32) * 0.055 +
      Math.PI * 2 * spin * spin * (3 - 2 * spin)
    planet.scale.setScalar(
      Math.min(48, w * 0.034) * (1 + 0.32 * Math.sin(spin * Math.PI)),
    )
    tracks.position.set(drift.x * 10, drift.y * 8, 0)
    const point = orbit(t * 0.12 + 2.9)
    beacon.position
      .set(point.x * w * 0.56, point.y * h * 0.31, 0)
      .applyAxisAngle(axis, 0.24)
    renderer.render(scene, camera)
  }
  const axis = new Vector3(0, 0, 1)
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !host.querySelector('.q42-expanded'))
      frame = requestAnimationFrame(draw)
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  const composing = new MutationObserver(sync)
  function move(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(
      ((e.clientX - rect.left) / w) * 2 - 1,
      1 - ((e.clientY - rect.top) / h) * 2,
    )
  }
  function pulse(e: PointerEvent) {
    move(e)
    wave.set((pointer.x * w) / 2, (pointer.y * h) / 2)
    if (
      Math.hypot(wave.x - planet.position.x, wave.y - planet.position.y) <
      Math.max(32, planet.scale.x * 1.9)
    )
      spin = 0
    uniforms.age.value = 0
  }
  function leave() {
    pointer.set(0, 0)
  }
  canvas.hidden = false
  resize()
  observer.observe(canvas)
  visibility.observe(host)
  composing.observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
  })
  const interactionArea =
    host.closest<HTMLElement>('.q42-questions-hero') ?? host
  interactionArea.addEventListener('pointermove', move)
  interactionArea.addEventListener('pointerdown', pulse)
  interactionArea.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', sync)
  return () => {
    cancelAnimationFrame(frame)
    visibility.disconnect()
    observer.disconnect()
    composing.disconnect()
    interactionArea.removeEventListener('pointermove', move)
    interactionArea.removeEventListener('pointerdown', pulse)
    interactionArea.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', sync)
    scene.traverse((obj) => {
      if (obj instanceof Mesh || obj instanceof Points || obj instanceof Line) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
    renderer.dispose()
  }
}
