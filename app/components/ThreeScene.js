'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    // ── Scene & Camera ──
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 7);

    // ── Lights (for chrome effect) ──
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 8, 5);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x4f46e5, 4.5, 30); // indigo
    fillLight.position.set(-5, 1, 3);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x0891b2, 3, 25); // cyan
    rimLight.position.set(4, -4, -2);
    scene.add(rimLight);

    const topLight = new THREE.PointLight(0xffffff, 1.5, 20);
    topLight.position.set(0, 8, 2);
    scene.add(topLight);

    // ── Morphing blob material (chrome) ──
    const blobMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x1c1c2e),
      metalness: 0.95,
      roughness: 0.08,
    });

    // Shader injection for vertex morphing
    const shaderRef = { uniforms: null };

    blobMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uMorphSpeed = { value: 1.0 };
      shader.uniforms.uMorphAmp = { value: 0.28 };

      shader.vertexShader = shader.vertexShader
        .replace(
          'void main() {',
          `uniform float uTime;
uniform float uMorphSpeed;
uniform float uMorphAmp;

float triWave(vec3 p, float t) {
  float a = sin(p.x * 1.3 + t * 0.7) * cos(p.y * 1.1 + t * 0.5);
  float b = sin(p.z * 1.5 + t * 0.9) * cos(p.x * 0.8 + t * 0.6);
  float c = sin(p.y * 0.9 + p.z * 1.2 + t * 1.1) * 0.4;
  float d = sin(p.x * 2.1 + t * 1.4) * sin(p.y * 1.7 + t * 0.3) * 0.2;
  return (a + b + c + d) / 2.0;
}

void main() {`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float t = uTime * uMorphSpeed;
float n = triWave(position, t);
transformed += normal * n * uMorphAmp;`
        );

      shaderRef.uniforms = shader.uniforms;
    };

    // ── Blob geometry ──
    const blobGeo = new THREE.SphereGeometry(2, 96, 96);
    const blob = new THREE.Mesh(blobGeo, blobMaterial);
    blob.position.set(2.2, 0, 0);
    scene.add(blob);

    // ── Outer wireframe (slightly larger) ──
    const wireGeo = new THREE.SphereGeometry(2.15, 28, 28);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.06,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.position.set(2.2, 0, 0);
    scene.add(wireMesh);

    // ── Floating ring ──
    const ringGeo = new THREE.TorusGeometry(2.7, 0.012, 3, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      transparent: true,
      opacity: 0.18,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(2.2, 0, 0);
    ring.rotation.x = Math.PI / 2.8;
    scene.add(ring);

    const ring2Geo = new THREE.TorusGeometry(2.5, 0.008, 3, 100);
    const ring2 = new THREE.Mesh(ring2Geo, new THREE.MeshBasicMaterial({
      color: 0x0891b2, transparent: true, opacity: 0.14,
    }));
    ring2.position.set(2.2, 0, 0);
    ring2.rotation.x = -Math.PI / 3.5;
    ring2.rotation.y = Math.PI / 5;
    scene.add(ring2);

    // ── Orbiting particles ──
    const orbCount = 180;
    const orbPositions = new Float32Array(orbCount * 3);
    const orbRadii = new Float32Array(orbCount);
    const orbSpeeds = new Float32Array(orbCount);
    const orbPhases = new Float32Array(orbCount);
    const orbInclinations = new Float32Array(orbCount);

    for (let i = 0; i < orbCount; i++) {
      orbRadii[i] = 2.6 + Math.random() * 1.4;
      orbSpeeds[i] = 0.04 + Math.random() * 0.08;
      orbPhases[i] = Math.random() * Math.PI * 2;
      orbInclinations[i] = (Math.random() - 0.5) * Math.PI;
    }

    const orbGeo = new THREE.BufferGeometry();
    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPositions, 3));
    const orbMat = new THREE.PointsMaterial({
      color: 0x4f46e5, size: 0.03, transparent: true, opacity: 0.75, sizeAttenuation: true,
    });
    const orbs = new THREE.Points(orbGeo, orbMat);
    orbs.position.set(2.2, 0, 0);
    scene.add(orbs);

    // ── Scroll state ──
    let scrollP = 0;
    let targetBlobX = 2.2, targetBlobY = 0, targetBlobScale = 1.0;
    let currentBlobX = 2.2, currentBlobY = 0, currentBlobScale = 1.0;

    const lerp = (a, b, t) => a + (b - a) * t;

    const getScrollP = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      return h > 0 ? Math.min(window.scrollY / h, 1) : 0;
    };

    // ── Mouse parallax ──
    let mouseX = 0, mouseY = 0;
    const onMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
      // Shift lights with mouse for live chrome reflection
      fillLight.position.set(-5 + mouseX * 1.5, 1 + mouseY * 1.0, 3);
      rimLight.position.set(4 + mouseX * 0.8, -4 + mouseY * 0.8, -2);
    };
    window.addEventListener('mousemove', onMouseMove);

    // ── Animation loop ──
    const clock = new THREE.Clock();
    let animId;

    const tick = () => {
      animId = requestAnimationFrame(tick);
      const elapsed = clock.getElapsedTime();
      const p = getScrollP();

      // Scroll → blob state
      if (p < 0.38) {
        const s = p / 0.38;
        targetBlobX = lerp(2.2, 0.8, s);
        targetBlobY = lerp(0, 0.2, s);
        targetBlobScale = lerp(1.0, 0.88, s);
      } else if (p < 0.74) {
        const s = (p - 0.38) / 0.36;
        targetBlobX = lerp(0.8, -2.5, s);
        targetBlobY = lerp(0.2, 0.5, s);
        targetBlobScale = lerp(0.88, 0.6, s);
      } else {
        const s = (p - 0.74) / 0.26;
        targetBlobX = lerp(-2.5, 0, s);
        targetBlobY = lerp(0.5, -0.5, s);
        targetBlobScale = lerp(0.6, 0.38, s);
      }

      const lf = 0.035;
      currentBlobX = lerp(currentBlobX, targetBlobX, lf);
      currentBlobY = lerp(currentBlobY, targetBlobY, lf);
      currentBlobScale = lerp(currentBlobScale, targetBlobScale, lf);

      const blobObjs = [blob, wireMesh, ring, ring2, orbs];
      blobObjs.forEach(obj => {
        obj.position.x = currentBlobX;
        obj.position.y = currentBlobY;
      });
      blob.scale.setScalar(currentBlobScale);
      wireMesh.scale.setScalar(currentBlobScale);
      ring.scale.setScalar(currentBlobScale);
      ring2.scale.setScalar(currentBlobScale);
      orbs.scale.setScalar(currentBlobScale);

      // Gentle float
      const floatOffset = Math.sin(elapsed * 0.35) * 0.09;
      blob.position.y = currentBlobY + floatOffset;
      wireMesh.position.y = currentBlobY + floatOffset;

      // Slow rotation
      blob.rotation.y = elapsed * 0.04;
      blob.rotation.x = elapsed * 0.022;
      wireMesh.rotation.y = -elapsed * 0.03;
      ring.rotation.z += 0.0008;
      ring2.rotation.z -= 0.0006;
      ring2.rotation.x += 0.0004;

      // Orbiting particles
      for (let i = 0; i < orbCount; i++) {
        const angle = elapsed * orbSpeeds[i] + orbPhases[i];
        const r = orbRadii[i];
        const inc = orbInclinations[i];
        orbPositions[i * 3]     = r * Math.cos(angle) * Math.cos(inc);
        orbPositions[i * 3 + 1] = r * Math.sin(inc) + Math.sin(elapsed * 0.3 + orbPhases[i]) * 0.15;
        orbPositions[i * 3 + 2] = r * Math.sin(angle) * Math.cos(inc);
      }
      orbGeo.attributes.position.needsUpdate = true;

      // Camera parallax
      camera.position.x += (mouseX * 0.25 - camera.position.x) * 0.03;
      camera.position.y += (mouseY * 0.2 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);

      // Morph shader uniforms
      if (shaderRef.uniforms) {
        shaderRef.uniforms.uTime.value = elapsed;
        // Slightly faster morph in projects section
        const morphSpeed = p > 0.38 && p < 0.74 ? 0.7 : 0.35;
        shaderRef.uniforms.uMorphSpeed.value = lerp(shaderRef.uniforms.uMorphSpeed.value, morphSpeed, 0.02);
      }

      renderer.render(scene, camera);
    };

    tick();

    // ── Resize ──
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} id="three-canvas" />;
}
