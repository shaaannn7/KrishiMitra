'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RefreshCw, Wind, Sun, Activity, Zap, Sprout, ShieldCheck, Compass, Layers, Droplets } from 'lucide-react';

export function Farm3DExperience() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [activeTab, setActiveTab] = useState<'harvest' | 'telemetry' | 'satellite'>('harvest');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  useEffect(() => {
    // 1. WebGL Context Check
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
        return;
      }
    } catch (e) {
      setWebGLSupported(false);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    // 2. Three.js Scene Setup
    const scene = new THREE.Scene();
    const width = container.clientWidth || 700;
    const height = container.clientHeight || 500;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2.5, 8.5);
    camera.lookAt(0, 0, 0);

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // ── 3D HIGH-END SCENE ELEMENTS ───────────────────────────────────────────
    const sceneGroup = new THREE.Group();
    scene.add(sceneGroup);

    // 1. Undulating Holographic Parametric Field (3D Crop Canopy Grid)
    const gridCols = isMobile ? 40 : 70;
    const gridRows = isMobile ? 40 : 70;
    const fieldGeo = new THREE.PlaneGeometry(16, 16, gridCols, gridRows);
    
    // Deform vertices into organic hill wave terrain
    const pos = fieldGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getY(i);
      const dist = Math.sqrt(x * x + z * z);
      const zHeight = Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.6 + Math.sin(dist * 0.8) * 0.3;
      pos.setZ(i, zHeight);
    }
    fieldGeo.computeVertexNormals();

    // Wireframe glowing mesh material
    const fieldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#059669'),
      emissive: new THREE.Color('#047857'),
      emissiveIntensity: 0.4,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });

    const fieldMesh = new THREE.Mesh(fieldGeo, fieldMat);
    fieldMesh.rotation.x = -Math.PI / 2.3;
    fieldMesh.position.y = -1.2;
    sceneGroup.add(fieldMesh);

    // 2. Central Bioluminescent 3D Crop Sprout Seed Capsule
    const capsuleGroup = new THREE.Group();
    capsuleGroup.position.y = 0.6;
    sceneGroup.add(capsuleGroup);

    // Outer Glass Egg Capsule
    const glassGeo = new THREE.SphereGeometry(1.4, 32, 32);
    glassGeo.scale(1, 1.35, 1); // Elongated seed pod shape

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#10b981'),
      emissive: new THREE.Color('#064e3b'),
      emissiveIntensity: 0.3,
      roughness: 0.08,
      metalness: 0.05,
      transmission: 0.9,
      thickness: 1.5,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    capsuleGroup.add(glassMesh);

    // Inner Glowing Sprout Leaves (Double Curved Blade Geometries)
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.5, 0.8, 0.2, 1.8);
    leafShape.quadraticCurveTo(0, 2.2, -0.2, 1.8);
    leafShape.quadraticCurveTo(-0.5, 0.8, 0, 0);

    const extrudeSettings = { depth: 0.04, bevelEnabled: true, bevelSegments: 3, steps: 2, bevelSize: 0.02, bevelThickness: 0.02 };
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, extrudeSettings);
    
    const leafMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#34d399'),
      emissive: new THREE.Color('#10b981'),
      emissiveIntensity: 0.8,
      roughness: 0.2,
      metalness: 0.1,
    });

    const leaf1 = new THREE.Mesh(leafGeo, leafMat);
    leaf1.position.set(-0.05, -0.7, 0);
    leaf1.rotation.z = -0.2;
    leaf1.rotation.y = 0.3;
    capsuleGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeo, leafMat);
    leaf2.position.set(0.05, -0.7, 0);
    leaf2.rotation.z = 0.25;
    leaf2.rotation.y = -0.4;
    leaf2.scale.set(0.85, 0.85, 0.85);
    capsuleGroup.add(leaf2);

    // 3. Orbiting Sensor Rings & Satellite Laser Sweepers
    const radarGroup = new THREE.Group();
    capsuleGroup.add(radarGroup);

    const radarRingGeo = new THREE.RingGeometry(2.0, 2.06, 64);
    const radarRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#38bdf8'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const radarRing = new THREE.Mesh(radarRingGeo, radarRingMat);
    radarRing.rotation.x = Math.PI / 2;
    radarGroup.add(radarRing);

    // Satellite Scanning Beam Laser Line
    const beamGeo = new THREE.ConeGeometry(2.1, 3.5, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#10b981'),
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      wireframe: true,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.y = 1.75;
    beamMesh.rotation.x = Math.PI;
    capsuleGroup.add(beamMesh);

    // 4. Floating Pollen & Chlorophyll Energy Particles
    const particleCount = isMobile ? 150 : 350;
    const particleGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    const scaleArray = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      posArray[i3] = (Math.random() - 0.5) * 12;
      posArray[i3 + 1] = (Math.random() - 0.5) * 7;
      posArray[i3 + 2] = (Math.random() - 0.5) * 10;
      scaleArray[i] = Math.random();
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.09,
      color: new THREE.Color('#fbbf24'),
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // ── LIGHTING SETUP ────────────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0x064e3b, 2.2);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xfbbf24, 5, 25);
    sunLight.position.set(5, 6, 4);
    scene.add(sunLight);

    const tealLight = new THREE.PointLight(0x38bdf8, 4, 25);
    tealLight.position.set(-6, -2, -3);
    scene.add(tealLight);

    const emeraldLight = new THREE.PointLight(0x10b981, 6, 20);
    emeraldLight.position.set(0, 2, 4);
    scene.add(emeraldLight);

    // ── MOUSE INTERACTION ──────────────────────────────────────────────────────
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left - width / 2;
      const y = e.clientY - rect.top - height / 2;
      mouseX = (x / width) * 2;
      mouseY = (y / height) * 2;
    };

    container.addEventListener('mousemove', handleMouseMove);

    // ── ANIMATION LOOP ────────────────────────────────────────────────────────
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth mouse follow
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      sceneGroup.rotation.y = elapsed * 0.15 + targetX * 0.5;
      sceneGroup.rotation.x = Math.sin(elapsed * 0.1) * 0.08 - targetY * 0.3;

      // Floating Capsule Levitation
      capsuleGroup.position.y = 0.6 + Math.sin(elapsed * 1.8) * 0.15;
      capsuleGroup.rotation.y = elapsed * 0.4;

      // Undulating Terrain Shader Wave effect
      const positions = fieldGeo.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        const wave = Math.sin(elapsed * 2.5 + x * 0.5 + y * 0.5) * 0.25;
        positions.setZ(i, wave);
      }
      positions.needsUpdate = true;

      // Radar Ring Pulse & Rotation
      radarRing.rotation.z = -elapsed * 0.8;
      const radarScale = 1 + Math.sin(elapsed * 3) * 0.08;
      radarRing.scale.set(radarScale, radarScale, radarScale);
      beamMesh.rotation.y = elapsed * 1.2;

      // Particle Floating Stream
      const pPositions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount * 3; i += 3) {
        pPositions[i + 1] += 0.006;
        pPositions[i] += Math.sin(elapsed + i) * 0.002;
        if (pPositions[i + 1] > 4.5) {
          pPositions[i + 1] = -3.5;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 700;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      fieldGeo.dispose();
      fieldMat.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      radarRingGeo.dispose();
      radarRingMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className="relative w-full rounded-[2.5rem] overflow-hidden p-6 md:p-10 border border-[rgba(16,185,129,0.35)] shadow-[0_30px_70px_rgba(0,0,0,0.7)]"
      style={{
        background: 'radial-gradient(130% 130% at 50% 10%, rgba(16, 185, 129, 0.22) 0%, rgba(10, 26, 15, 0.96) 65%, rgba(4, 14, 8, 1) 100%)',
        backdropFilter: 'blur(32px)',
      }}
    >
      {/* Background Lighting Rays */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-gradient-to-b from-emerald-500/20 via-teal-500/10 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-10 w-80 h-80 bg-amber-500/15 rounded-full blur-[130px] pointer-events-none" />

      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.6) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[rgba(16,185,129,0.18)] border border-[rgba(16,185,129,0.4)] text-[#34d399] text-xs font-extrabold uppercase tracking-widest mb-3 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>Next-Gen 3D Precision Agritech Engine</span>
          </div>
          <h3 className="text-3xl md:text-5xl font-black text-white tracking-tight bg-gradient-to-r from-white via-emerald-100 to-teal-300 bg-clip-text text-transparent">
            Living Crop Intelligence Stage
          </h3>
        </div>

        {/* View Mode Pills */}
        <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.1)] backdrop-blur-2xl">
          <button
            onClick={() => setActiveTab('harvest')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-300 ${
              activeTab === 'harvest'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.6)] scale-105'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sprout className="w-4 h-4" />
            <span>Bioluminescent Sprout</span>
          </button>

          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-300 ${
              activeTab === 'telemetry'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.6)] scale-105'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Soil NPK Grid</span>
          </button>

          <button
            onClick={() => setActiveTab('satellite')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all duration-300 ${
              activeTab === 'satellite'
                ? 'bg-gradient-to-r from-amber-500 to-emerald-600 text-white shadow-[0_0_20px_rgba(245,158,11,0.6)] scale-105'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Satellite Radar</span>
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Stage */}
      <div className="relative w-full h-[450px] md:h-[540px] flex items-center justify-center">
        {webGLSupported ? (
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        ) : (
          /* WebGL Fallback Glass Orb */
          <div className="relative flex items-center justify-center w-80 h-80 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-amber-300 p-1.5 shadow-[0_0_70px_rgba(16,185,129,0.7)] animate-pulse">
            <div className="w-full h-full rounded-full bg-[#0a1a0f]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center">
              <Sprout className="w-16 h-16 text-emerald-400 mb-4 animate-bounce" />
              <p className="font-extrabold text-white text-xl tracking-wide">KrishiMitra 3D Telemetry</p>
              <p className="text-white/60 text-xs mt-2">Realtime Parametric Shader Active</p>
            </div>
          </div>
        )}

        {/* Dynamic Glass Metric Cards Overlay */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="absolute left-4 top-6 z-20 p-4 md:p-5 rounded-3xl bg-[rgba(10,26,15,0.92)] border border-[rgba(16,185,129,0.4)] shadow-[0_16px_50px_rgba(0,0,0,0.7)] backdrop-blur-2xl pointer-events-none max-w-[240px]"
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#34d399] mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            Live Soil Moisture
          </div>
          <div className="text-3xl font-black text-white tracking-tight">44.8%</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 w-[78%]" />
          </div>
          <p className="text-white/60 text-[11px] font-semibold mt-2">Volumetric Water Index: Optimal</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="absolute right-4 bottom-8 z-20 p-4 md:p-5 rounded-3xl bg-[rgba(10,26,15,0.92)] border border-[rgba(245,158,11,0.4)] shadow-[0_16px_50px_rgba(0,0,0,0.7)] backdrop-blur-2xl pointer-events-none max-w-[240px]"
        >
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#fbbf24] mb-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            AI Yield Boost Forecast
          </div>
          <div className="text-3xl font-black text-white tracking-tight">+28.4%</div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-2">
            <div className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 w-[88%]" />
          </div>
          <p className="text-white/60 text-[11px] font-semibold mt-2">Based on 14-Day Microclimate</p>
        </motion.div>
      </div>

      {/* Footer Info & Shader Stats */}
      <div className="relative z-10 flex flex-wrap items-center justify-between border-t border-[rgba(255,255,255,0.1)] pt-5 mt-2 text-xs text-white/60">
        <span className="flex items-center gap-2 font-semibold">
          <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin-slow" />
          Interactive 3D WebGL Shader • Move cursor across stage to rotate & distort wave field
        </span>
        <div className="flex items-center gap-4 font-bold text-emerald-300">
          <span>60 FPS Target</span>
          <span>•</span>
          <span>Bioluminescent Shader</span>
          <span>•</span>
          <span>GPU Accelerated</span>
        </div>
      </div>
    </div>
  );
}

export default Farm3DExperience;
