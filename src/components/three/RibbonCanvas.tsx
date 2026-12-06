"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uTwist;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    vUv = uv;
    vec3 p = position;

    // Twist the strip around its long (x) axis.
    float a = p.x * uTwist;
    float y = p.y;
    float z = p.z;
    p.y = y * cos(a) - z * sin(a);
    p.z = y * sin(a) + z * cos(a);

    // Gentle travelling wave so it never sits still.
    p.z += sin(p.x * 1.6 + uTime * 0.9) * 0.18;
    p.y += sin(p.x * 2.4 + uTime * 0.7) * 0.06;

    vPos = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec3 vPos;

  void main() {
    // Surface normal from screen-space derivatives (flat shading that reads as folds).
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    if (!gl_FrontFacing) n = -n;

    vec3 lightDir = normalize(vec3(0.4, 0.8, 0.9));
    float diff = max(dot(n, lightDir), 0.0);
    float spec = pow(max(dot(reflect(-lightDir, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);

    // Fine woven grain.
    float grain = sin(vUv.x * 900.0) * sin(vUv.y * 260.0) * 0.04;

    vec3 col = uColor * (0.35 + 0.85 * diff) + grain;
    col += spec * 0.35;

    // Gold zari borders along both long edges.
    float edge = smoothstep(0.07, 0.05, vUv.y) + smoothstep(0.93, 0.95, vUv.y);
    vec3 gold = vec3(0.85, 0.66, 0.25) * (0.6 + 0.6 * diff) + spec * 0.5;
    col = mix(col, gold, clamp(edge, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

type Props = {
  color: string;
  /** Scroll progress 0..1, updated by ScrollTrigger in the parent. */
  progress: React.MutableRefObject<number>;
};

export default function RibbonCanvas({ color, progress }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const uColor = useRef<THREE.Color | null>(null);
  const initialColor = useRef(color);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 6;

    const geometry = new THREE.PlaneGeometry(7, 1.5, 260, 50);
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uTwist: { value: 0.4 },
        uColor: { value: new THREE.Color(initialColor.current) },
      },
    });
    uColor.current = material.uniforms.uColor.value as THREE.Color;

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.z = -0.12;
    scene.add(mesh);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // Pull the camera back on narrow screens so the ribbon still fits.
      camera.position.z = w < 700 ? 9 : 6;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const clock = new THREE.Clock();
    let twist = 0.4;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setAnimationLoop(() => {
      if (!visible) return; // don't burn GPU when off-screen
      const t = reduce ? 0 : clock.getElapsedTime();
      // Scroll winds the ribbon up: more progress, more twist.
      const targetTwist = 0.4 + Math.sin(progress.current * Math.PI) * 1.6;
      twist += (targetTwist - twist) * 0.06;
      material.uniforms.uTime.value = t;
      material.uniforms.uTwist.value = twist;
      mesh.rotation.y = (progress.current - 0.5) * 0.6;
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  // Tween the ribbon colour when a swatch is picked.
  useEffect(() => {
    if (!uColor.current) return;
    const c = new THREE.Color(color);
    gsap.to(uColor.current, { r: c.r, g: c.g, b: c.b, duration: 0.8, ease: "power2.out" });
  }, [color]);

  return <div ref={mount} className="ribbon-mount" />;
}
