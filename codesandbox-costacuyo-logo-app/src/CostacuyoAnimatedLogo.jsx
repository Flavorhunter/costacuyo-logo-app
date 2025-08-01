// Costacuyo logo animation in React + Three.js + GSAP + Shaders with Tailwind container
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { gsap } from 'gsap';

export default function CostacuyoAnimatedLogo() {
  const containerRef = useRef();

  useEffect(() => {
    let scene, camera, renderer, controls, logoGroup;

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#fff8f0');

    camera = new THREE.PerspectiveCamera(75, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    containerRef.current.appendChild(renderer.domElement);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const logoMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0.0 },
        color1: { value: new THREE.Color('#F47D8A') },
        color2: { value: new THREE.Color('#00B2A9') }
      },
      vertexShader: \`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z += sin(p.x * 10.0 + time) * 0.1;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      \`,
      fragmentShader: \`
        varying vec2 vUv;
        uniform float time;
        uniform vec3 color1;
        uniform vec3 color2;
        void main() {
          float alpha = 0.5 + 0.5 * sin(time + vUv.x * 10.0);
          vec3 color = mix(color1, color2, vUv.y);
          gl_FragColor = vec4(color, alpha);
        }
      \`,
      transparent: true
    });

    logoGroup = new THREE.Group();

    const flamingo = new THREE.Mesh(new THREE.TorusKnotGeometry(0.2, 0.05, 100, 16), logoMaterial);
    flamingo.position.set(-2, 1, 0);
    logoGroup.add(flamingo);

    const umbrella = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 32), logoMaterial);
    umbrella.position.set(0, 1, 0);
    logoGroup.add(umbrella);

    const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 16, 100, Math.PI), logoMaterial);
    wave.position.set(2, 0, 0);
    logoGroup.add(wave);

    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 32), logoMaterial);
    shell.position.set(-1, -1, 0);
    logoGroup.add(shell);

    scene.add(logoGroup);

    const animate = (time) => {
      requestAnimationFrame(animate);
      controls.update();

      if (logoGroup) {
        logoGroup.rotation.y += 0.005;
        logoGroup.children.forEach((child, i) => {
          child.rotation.x += 0.005 * (i + 1);
        });
      }

      logoGroup.children.forEach((child) => {
        child.material.uniforms.time.value = time * 0.001;
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      containerRef.current.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="w-full h-[500px] rounded-2xl shadow-xl" />;
}
