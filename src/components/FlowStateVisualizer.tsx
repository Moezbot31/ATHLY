/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { 
  Sparkles, 
  Wind, 
  Play, 
  Pause, 
  Activity, 
  Heart, 
  Volume2, 
  VolumeX, 
  Info, 
  Compass, 
  Zap, 
  RefreshCw,
  Clock
} from 'lucide-react';
import { UserProfile, CycleStatus } from '../types';
import { SparklesCore } from './Sparkles';

interface FlowStateVisualizerProps {
  profile: UserProfile;
  cycleStatus: CycleStatus;
}

interface AuraPreset {
  name: string;
  phaseMatch: string;
  description: string;
  speed: number;
  colorA: [number, number, number];
  colorB: [number, number, number];
  colorC: [number, number, number];
  colorD: [number, number, number];
  borderColor: string;
  glowColor: string;
}

// Interactive aura palettes representing biological cyclic rhythms
const AURA_PRESETS: Record<string, AuraPreset> = {
  menstrual: {
    name: "Menstrual Restoration",
    phaseMatch: "Menstrual",
    description: "Deep soothing crimson & starry indigo flow representing internal rest, high cellular cleaning, and somatic alignment.",
    speed: 0.35,
    colorA: [0.15, 0.05, 0.25], // Deep reddish violet
    colorB: [0.45, 0.20, 0.35], // Rose tones
    colorC: [1.0, 1.0, 1.0],
    colorD: [0.263, 0.416, 0.557], // Indigo
    borderColor: "border-rose-950/45",
    glowColor: "shadow-rose-950/20"
  },
  follicular: {
    name: "Follicular Awakening",
    phaseMatch: "Follicular",
    description: "Rising pastel pinks & vibrant teal flow indicating rising estrogen, rapid recovery rate, and cellular motivation.",
    speed: 0.68,
    colorA: [0.4, 0.3, 0.5],
    colorB: [0.35, 0.45, 0.5],
    colorC: [2.0, 1.0, 0.5],
    colorD: [0.45, 0.22, 0.35],
    borderColor: "border-pink-900/35",
    glowColor: "shadow-pink-900/20"
  },
  ovulatory: {
    name: "Ovulatory Peak",
    phaseMatch: "Ovulatory",
    description: "Vivid, energetic violet, golden copper & fuchsia flow mirroring metabolic peak, neural speed, and high performance capacity.",
    speed: 0.95,
    colorA: [0.65, 0.3, 0.2],
    colorB: [0.35, 0.45, 0.3],
    colorC: [2.2, 1.1, 1.1],
    colorD: [0.1, 0.3, 0.4],
    borderColor: "border-[#F472B6]/40",
    glowColor: "shadow-[#F472B6]/20"
  },
  luteal: {
    name: "Luteal Centering",
    phaseMatch: "Luteal",
    description: "Steady copper gold & rich velvet twilight flow to ground nervous excitation and support recovery during progesterone dominance.",
    speed: 0.48,
    colorA: [0.35, 0.25, 0.15],
    colorB: [0.45, 0.35, 0.45],
    colorC: [1.3, 1.0, 1.0],
    colorD: [0.28, 0.15, 0.22],
    borderColor: "border-violet-950/45",
    glowColor: "shadow-violet-950/20"
  }
};

// Resonant Breathing coach patterns
interface BreathPattern {
  name: string;
  inhale: number;
  hold1: number;
  exhale: number;
  hold2: number;
  description: string;
  benefits: string;
}

const BREATH_PATTERNS: Record<string, BreathPattern> = {
  coherent: {
    name: "Optimal Coherence (HRV Balance)",
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0,
    description: "Establishes a 10-second wave balancing the autonomic nervous system and raising Heart Rate Variability.",
    benefits: "Great for Follicular rising phase; speeds cellular oxygenation."
  },
  box: {
    name: "Tactical Calm (Box Breathing)",
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    description: "Equally distributed intervals to ground neural spikes and center the somatic axis.",
    benefits: "Ideal for steady Luteal workouts or performance focus."
  },
  restorative: {
    name: "Restorative Drift (4-7-8)",
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    description: "Significantly extends exhalation to maximize vagus nerve stimulation and ease physical stress.",
    benefits: "Perfect bedtime breathing or Menstrual restoration."
  },
  energizer: {
    name: "Aura Energizer Focus",
    inhale: 3,
    hold1: 1,
    exhale: 3,
    hold2: 1,
    description: "Slightly quickened cycles with positive physical focus to pump metabolic clean-up.",
    benefits: "Superb pre-workout activation for Ovulatory peaks."
  }
};

// Bio-Frequency overlays for Solfeggio Entrainments
interface FrequencyItem {
  hz: number;
  name: string;
  description: string;
  wavelengthSpeed: number;
  activeColor: string;
}

const FREQUENCIES: FrequencyItem[] = [
  { hz: 285, name: "Tissue Recovery Resonance", description: "Speeds cellular recovery & micro-muscle recovery feedback.", wavelengthSpeed: 0.6, activeColor: "stroke-emerald-450" },
  { hz: 432, name: "Cosmic Coherence Tune", description: "Standard atmospheric grounding and heart rhythm tuning.", wavelengthSpeed: 1.0, activeColor: "stroke-[#F472B6]" },
  { hz: 528, name: "Energetic Solar Repair", description: "Cellular rejuvenation vibes matched to peak hormone release.", wavelengthSpeed: 1.5, activeColor: "stroke-amber-450" },
  { hz: 639, name: "Bio-Feedback Regulator", description: "Soothes adrenal fatigue and regulates metabolic strain.", wavelengthSpeed: 0.8, activeColor: "stroke-[#6366F1]" }
];

export default function FlowStateVisualizer({ profile, cycleStatus }: FlowStateVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  
  // State elements
  const [activeAuraKey, setActiveAuraKey] = useState<string>("follicular");
  const [autoSync, setAutoSync] = useState(true);
  const [isInteractive, setIsInteractive] = useState(true);
  
  // Audio state
  const [isAudioMuted, setIsAudioMuted] = useState(true);
  const [selectedFreqIndex, setSelectedFreqIndex] = useState(1);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [oscillatorNode, setOscillatorNode] = useState<OscillatorNode | null>(null);
  const [gainNode, setGainNode] = useState<GainNode | null>(null);

  // Breathing Guide coach state
  const [selectedBreathKey, setSelectedBreathKey] = useState<string>("coherent");
  const [breathStage, setBreathStage] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Hold Output' | 'Ready'>('Ready');
  const [breathCounter, setBreathCounter] = useState(0);
  const [isBreathingCoachActive, setIsBreathingCoachActive] = useState(false);
  const [breathsCompleted, setBreathsCompleted] = useState(0);
  
  // Uniform target for breathing - will rise from 0.0 (empty) to 1.0 (full lungs)
  const breathStateUniform = useRef(0.0);

  // Auto-sync visual theme to active biological phase
  useEffect(() => {
    if (autoSync) {
      const activePhase = cycleStatus.phase.toLowerCase();
      if (activePhase.includes('menstrual')) {
        setActiveAuraKey('menstrual');
      } else if (activePhase.includes('ovulator')) {
        setActiveAuraKey('ovulatory');
      } else if (activePhase.includes('luteal')) {
        setActiveAuraKey('luteal');
      } else {
        setActiveAuraKey('follicular');
      }
    }
  }, [cycleStatus.phase, autoSync]);

  // Set default breathing pattern to match cycle phase
  useEffect(() => {
    if (autoSync) {
      const activePhase = cycleStatus.phase.toLowerCase();
      if (activePhase.includes('menstrual')) {
        setSelectedBreathKey('restorative');
        setSelectedFreqIndex(3); // 639Hz bio-regulation
      } else if (activePhase.includes('ovulator')) {
        setSelectedBreathKey('energizer');
        setSelectedFreqIndex(2); // 528Hz cell repair
      } else if (activePhase.includes('luteal')) {
        setSelectedBreathKey('box');
        setSelectedFreqIndex(0); // 285Hz tissue recovery
      } else {
        setSelectedBreathKey('coherent');
        setSelectedFreqIndex(1); // 432Hz coherence
      }
    }
  }, [cycleStatus.phase, autoSync]);

  // WebGL Shaders Initialization & Loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set WebGL context
    const gl = canvas.getContext('webgl');
    if (!gl) {
      console.error('WebGL not supported');
      return;
    }

    // Vertex shader source
    const vertexShaderSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment shader incorporating beautiful biological aura syncing uniforms
    const fragmentShaderSource = `
      precision mediump float;
      
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform float u_speed;
      uniform float u_breath_pulse;
      uniform vec3 u_color_a;
      uniform vec3 u_color_b;
      uniform vec3 u_color_c;
      uniform vec3 u_color_d;
      
      vec3 palette(float t) {
        return u_color_a + u_color_b * cos(6.28318 * (u_color_c * t + u_color_d));
      }
      
      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 uv0 = uv;
        uv = uv * 2.0 - 1.0;
        uv.x *= u_resolution.x / u_resolution.y;
        
        float d = length(uv);
        vec3 col = vec3(0.0);
        
        // Setup fractal dimension warping responsive to breathing pulse
        float spaceScale = 1.32 + u_breath_pulse * 0.18;
        
        // Overlay layers matching user interaction and dynamic aura flows
        for(float i = 0.0; i < 4.0; i++) {
          uv = fract(uv * spaceScale) - 0.5;
          
          d = length(uv) * exp(-length(uv0));
          vec3 color = palette(length(uv0) + i * 0.45 + u_time * (u_speed * 0.12));
          
          d = sin(d * 4.2 + u_time * u_speed) / 36.0;
          d = pow(0.005 / d, 1.6);
          
          // Mouse interaction coordinate warping
          vec2 mouseEffect = u_mouse - uv0;
          float mouseDist = length(mouseEffect);
          
          // Warp calculations with dynamic breathing waves
          d *= 1.0 + sin(mouseDist * (11.0 + u_breath_pulse * 4.0) - u_time * 2.2) * (0.09 + u_breath_pulse * 0.06);
          
          col += color * d;
        }
        
        // Add subtle biological fluid wave displacement
        float wave = sin(uv0.x * 2.5 + u_time * u_speed) * 0.015;
        col += vec3(wave * 0.8);
        
        // Add smooth cosmic edge gradient
        vec3 backdropGradient = mix(u_color_a * 0.2, u_color_d * 0.75, uv0.y + sin(u_time * 0.4) * 0.25);
        col = mix(col, backdropGradient, 0.32 + u_breath_pulse * 0.08);
        
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    // Shader creation utility
    function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertexShader || !fragmentShader) return;

    // Program initiation
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(program));
      return;
    }

    // Positions for full-screen drawing quad
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1,
    ]);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    // Grab WebGL uniform pointers
    const positionLocation = gl.getAttribLocation(program, 'a_position');
    const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    const timeLocation = gl.getUniformLocation(program, 'u_time');
    const mouseLocation = gl.getUniformLocation(program, 'u_mouse');
    const speedLocation = gl.getUniformLocation(program, 'u_speed');
    const breathPulseLocation = gl.getUniformLocation(program, 'u_breath_pulse');

    const colorALocation = gl.getUniformLocation(program, 'u_color_a');
    const colorBLocation = gl.getUniformLocation(program, 'u_color_b');
    const colorCLocation = gl.getUniformLocation(program, 'u_color_c');
    const colorDLocation = gl.getUniformLocation(program, 'u_color_d');

    const handleResize = () => {
      // Give the canvas local container boundaries bounding box
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 500;
      canvas.height = rect?.height || 500;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      if (isInteractive && canvas) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;
        mouseRef.current.x = Math.max(0, Math.min(1, clientX / rect.width));
        mouseRef.current.y = Math.max(0, Math.min(1, 1.0 - (clientY / rect.height)));
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);

    const startTime = Date.now();
    let frameActive = true;

    // Core Animation loop
    const render = () => {
      if (!frameActive) return;
      
      const currentTime = (Date.now() - startTime) * 0.001;
      
      gl.clearColor(0.04, 0.04, 0.06, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(timeLocation, currentTime);
      gl.uniform2f(mouseLocation, mouseRef.current.x, mouseRef.current.y);

      // Load active theme configuration parameters
      const preset = AURA_PRESETS[activeAuraKey] || AURA_PRESETS.follicular;
      gl.uniform1f(speedLocation, preset.speed);
      
      // Send the current breathing coach lung capacity level of user to warp space
      gl.uniform1f(breathPulseLocation, breathStateUniform.current);

      gl.uniform3f(colorALocation, preset.colorA[0], preset.colorA[1], preset.colorA[2]);
      gl.uniform3f(colorBLocation, preset.colorB[0], preset.colorB[1], preset.colorB[2]);
      gl.uniform3f(colorCLocation, preset.colorC[0], preset.colorC[1], preset.colorC[2]);
      gl.uniform3f(colorDLocation, preset.colorD[0], preset.colorD[1], preset.colorD[2]);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    // Cleanup WebGL elements
    return () => {
      frameActive = false;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
      if (canvas) {
        canvas.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [activeAuraKey, isInteractive]);

  // Breathing Coach intervals and state driver
  useEffect(() => {
    if (!isBreathingCoachActive) {
      setBreathStage('Ready');
      setBreathCounter(0);
      breathStateUniform.current = 0.0;
      return;
    }

    const pattern = BREATH_PATTERNS[selectedBreathKey] || BREATH_PATTERNS.coherent;
    let secondsElapsed = 0;
    
    // Set initiating stage
    setBreathStage('Inhale');
    setBreathCounter(pattern.inhale);

    const intervalId = setInterval(() => {
      secondsElapsed += 1;

      setBreathStage((prevStage) => {
        let currentTargetSeconds = 0;
        let nextStage: typeof prevStage = 'Inhale';

        if (prevStage === 'Inhale') {
          currentTargetSeconds = pattern.inhale;
          if (secondsElapsed >= currentTargetSeconds) {
            secondsElapsed = 0;
            if (pattern.hold1 > 0) {
              nextStage = 'Hold';
              setBreathCounter(pattern.hold1);
            } else {
              nextStage = 'Exhale';
              setBreathCounter(pattern.exhale);
            }
          } else {
            // Uniformly interpolate lung volume up to 1.0 during Inhale
            const progress = (secondsElapsed / currentTargetSeconds);
            breathStateUniform.current = progress;
            setBreathCounter(currentTargetSeconds - secondsElapsed);
            return prevStage;
          }
        } 
        
        else if (prevStage === 'Hold') {
          currentTargetSeconds = pattern.hold1;
          if (secondsElapsed >= currentTargetSeconds) {
            secondsElapsed = 0;
            nextStage = 'Exhale';
            setBreathCounter(pattern.exhale);
          } else {
            breathStateUniform.current = 1.0; // keep lungs full
            setBreathCounter(currentTargetSeconds - secondsElapsed);
            return prevStage;
          }
        } 
        
        else if (prevStage === 'Exhale') {
          currentTargetSeconds = pattern.exhale;
          if (secondsElapsed >= currentTargetSeconds) {
            secondsElapsed = 0;
            if (pattern.hold2 > 0) {
              nextStage = 'Hold Output';
              setBreathCounter(pattern.hold2);
            } else {
              // Cycle completed! increment session count
              setBreathsCompleted((b) => b + 1);
              nextStage = 'Inhale';
              setBreathCounter(pattern.inhale);
            }
          } else {
            // Uniformly interpolate lung volume down from 1.0 to 0.0
            const progress = 1.0 - (secondsElapsed / currentTargetSeconds);
            breathStateUniform.current = progress;
            setBreathCounter(currentTargetSeconds - secondsElapsed);
            return prevStage;
          }
        } 
        
        else if (prevStage === 'Hold Output') {
          currentTargetSeconds = pattern.hold2;
          if (secondsElapsed >= currentTargetSeconds) {
            secondsElapsed = 0;
            setBreathsCompleted((b) => b + 1);
            nextStage = 'Inhale';
            setBreathCounter(pattern.inhale);
          } else {
            breathStateUniform.current = 0.0; // keep lungs empty
            setBreathCounter(currentTargetSeconds - secondsElapsed);
            return prevStage;
          }
        }

        // Just safety fallback to reset transition
        if (nextStage === 'Inhale') {
          breathStateUniform.current = 0.0;
        } else if (nextStage === 'Hold') {
          breathStateUniform.current = 1.0;
        } else if (nextStage === 'Exhale') {
          breathStateUniform.current = 1.0;
        } else if (nextStage === 'Hold Output') {
          breathStateUniform.current = 0.0;
        }

        return nextStage;
      });

    }, 1000);

    return () => clearInterval(intervalId);
  }, [isBreathingCoachActive, selectedBreathKey]);

  // Audio synthethizer control utilizing web-audio API lazy-load
  const buildAudioContext = () => {
    if (audioContext) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    
    // Choose correct standard frequency hz 
    const targetHz = FREQUENCIES[selectedFreqIndex].hz;
    osc.frequency.setValueAtTime(targetHz, ctx.currentTime);

    // Dynamic low volume comfort drone
    gain.gain.setValueAtTime(isAudioMuted ? 0 : 0.035, ctx.currentTime);

    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();

    setAudioContext(ctx);
    setOscillatorNode(osc);
    setGainNode(gain);
  };

  const handleToggleMute = () => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);

    if (!audioContext) {
      buildAudioContext();
    } else if (gainNode) {
      // Fade smooth in/out to avoid popping
      gainNode.gain.setTargetAtTime(nextMuted ? 0.0 : 0.035, audioContext.currentTime, 0.25);
    }
  };

  // Adjust frequency on target oscillator node if active
  const handleFreqSelect = (idx: number) => {
    setSelectedFreqIndex(idx);
    const targetHz = FREQUENCIES[idx].hz;
    
    if (!audioContext) {
      // If user clicks, lazy bootstrap
      buildAudioContext();
    }
    
    if (oscillatorNode && audioContext) {
      oscillatorNode.frequency.setTargetAtTime(targetHz, audioContext.currentTime, 0.4);
    }
  };

  // Terminate audio on unmount safely
  useEffect(() => {
    return () => {
      if (oscillatorNode) {
        try { oscillatorNode.stop(); } catch(e){}
      }
      if (audioContext) {
        try { audioContext.close(); } catch(e){}
      }
    };
  }, [oscillatorNode, audioContext]);

  return (
    <div className="px-6 py-4 flex flex-col gap-6 select-none animate-fade-in text-neutral-200">
      
      {/* Page Title Row */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <span className="text-xs text-[#F472B6] font-bold tracking-widest uppercase mb-1 block font-mono">Bio-Resonance Chamber</span>
          <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Flow State & Neural Syncer</span>
            <Sparkles className="w-5.5 h-5.5 text-[#F472B6]" />
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed mt-1 max-w-xl">
            A beautiful WebGL quantum-flow gradient designed to map your kinetic focus and hormonal cycles. Sync your respiration rate to align your autonomic nervous system.
          </p>
        </div>

        {/* Dynamic Biological Hook status label */}
        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#16161A] border border-white/10 rounded-2xl">
            <span className="flex h-2 w-2 rounded-full bg-emerald-450 animate-pulse"></span>
            <span className="text-xs font-mono font-bold text-neutral-300">Resonant Target: {cycleStatus.phase}</span>
          </div>
          {autoSync && (
            <span className="text-[9px] font-mono text-[#F472B6] tracking-wider uppercase mt-1">
              🧬 Auto-Biologically Synced
            </span>
          )}
        </div>
      </div>

      {/* Main Layout split: Interactive visual canvas + Coach configurations controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COMPONENT/COLUMN: Immersive Visual Canvas Arena (7 columns) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Main Visualizer viewport card */}
          <div className={`relative overflow-hidden bg-[#0F0F12] rounded-[36px] border ${AURA_PRESETS[activeAuraKey]?.borderColor || 'border-white/5'} flex flex-col h-[400px] md:h-[460px] shadow-2xl transition-all duration-500`}>
            
            {/* The WebGL Canvas */}
            <canvas 
              ref={canvasRef} 
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 block ${isInteractive ? 'cursor-radial' : ''}`}
            />

            {/* Shimmering sparkles on top of WebGL fluid flow */}
            <div className="absolute inset-0 pointer-events-none z-0 opacity-40 mix-blend-screen">
              <SparklesCore
                id="auric-sparkles"
                background="transparent"
                minSize={0.6}
                maxSize={1.6}
                particleDensity={55}
                particleColor="#FFFFFF"
                speed={0.7}
              />
            </div>

            {/* Glowing peripheral overlays */}
            <div className="absolute inset-0 bg-radial-vignette pointer-events-none opacity-45"></div>

            {/* TOP BAR OVERLAYS inside Canvas */}
            <div className="absolute top-4 left-4 right-4 flex justify-between items-center pointer-events-none">
              <div className="px-3 py-1.5 bg-neutral-950/75 backdrop-blur-md border border-white/10 rounded-xl flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
                <span className="text-[10px] text-white font-mono uppercase tracking-wide">
                  {AURA_PRESETS[activeAuraKey]?.name}
                </span>
              </div>

              {/* Interaction Indicators */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsInteractive(!isInteractive)}
                  className="pointer-events-auto px-2.5 py-1.5 bg-neutral-950/75 hover:bg-neutral-900 border border-white/10 hover:border-white/20 text-[10px] text-white font-bold rounded-lg transition active:scale-95 flex items-center gap-1.5"
                >
                  <span>{isInteractive ? '🖱️ Interactive' : '🚫 Locked'}</span>
                </button>
              </div>
            </div>

            {/* MIDDLE OVERLAY: Expandable Breath visualizer guide */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
              
              {/* Expandable breath ring */}
              <div 
                className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 relative transition-all duration-1000 ${
                  isBreathingCoachActive ? 'bg-black/45 backdrop-blur-xs border-indigo-400/40 shadow-2xl shadow-indigo-500/15' : 'bg-black/25 border-white/5'
                }`}
                style={{
                  transform: `scale(${1.0 + breathStateUniform.current * 0.40})`,
                }}
              >
                {/* Visualizer micro pulses */}
                <div className="absolute inset-[-8px] border-2 border-[#F472B6]/15 rounded-full animate-ping pointer-events-none opacity-25"></div>
                
                <Wind className={`w-6 h-6 leading-none transition duration-700 ${
                  isBreathingCoachActive ? 'text-[#F472B6] animate-pulse' : 'text-neutral-500'
                }`} />

                {/* Counter text */}
                {isBreathingCoachActive ? (
                  <div className="absolute bottom-5 inset-x-0 flex flex-col items-center">
                    <span className="text-xl font-black text-white tracking-widest leading-none font-mono">
                      {breathCounter}s
                    </span>
                    <span className="text-[10px] text-[#F472B6] font-bold tracking-tight uppercase mt-0.5 animate-pulse">
                      {breathStage}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-1.5">
                    Ready
                  </span>
                )}
              </div>

              {/* Completion tally overlay */}
              {isBreathingCoachActive && breathsCompleted > 0 && (
                <div className="absolute bottom-16 px-3.5 py-1 bg-black/60 border border-white/5 text-[9px] font-mono font-bold text-sky-450 rounded-full flex items-center gap-1.5">
                  <Activity className="w-3 h-3 text-emerald-400" />
                  <span>Completed: {breathsCompleted} breaths</span>
                </div>
              )}
            </div>

            {/* BOTTOM OVERLAYS: Interactive speed telemetry indicator */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center pointer-events-none">
              <span className="text-[9px] text-neutral-500 tracking-wider font-mono">
                Speed modulation: {AURA_PRESETS[activeAuraKey]?.speed}x
              </span>
              <div className="flex gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400/80 animate-ping"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#F472B6]/80 animate-ping delay-75"></span>
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400/80 animate-ping delay-150"></span>
              </div>
            </div>

          </div>

          {/* Quick guide and bio-feedback indicators */}
          <div className="bg-[#16161A]/40 p-4 rounded-3xl border border-white/5 flex items-start gap-4">
            <Info className="w-5 h-5 text-[#F472B6] shrink-0 mt-0.5" />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Breathing Coach Instructions</h4>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                As the breathing rings expand, inhale deep through the nose to inflate your core. Hold as instructed, then exhale fully to release metabolic stresses. If interaction is unlocked, slide or tap on the canvas to ripple the bio-frequency wave fields.
              </p>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Control center panels (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* CONTROL PANEL 1: RESU RESONATOR & BREATH CONTROLLER */}
          <div className="bg-[#16161A] p-5 rounded-3xl border border-white/5 flex flex-col gap-4 text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-[#F472B6]" />
                <span className="text-xs font-black uppercase tracking-wider text-white">Somatic Breath Coach</span>
              </div>
              
              <button
                onClick={() => setIsBreathingCoachActive(!isBreathingCoachActive)}
                className={`px-4 py-1.5 text-xs font-bold uppercase rounded-xl transition-all duration-200 active:scale-95 flex items-center gap-1.5 ${
                  isBreathingCoachActive 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/35 hover:bg-rose-500/30' 
                    : 'bg-gradient-to-r from-[#F472B6] to-[#6366F1] text-black font-extrabold shadow-lg shadow-[#F472B6]/15 hover:opacity-90'
                }`}
              >
                {isBreathingCoachActive ? <Pause className="w-3 h-3 fill-rose-300" /> : <Play className="w-3 h-3 fill-black" />}
                <span>{isBreathingCoachActive ? "Stop Coach" : "Begin Coach"}</span>
              </button>
            </div>

            {/* Pattern pick list */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider">Select Resonant Pattern</span>
              
              <div className="flex flex-col gap-2">
                {Object.entries(BREATH_PATTERNS).map(([key, item]) => {
                  const isSelected = selectedBreathKey === key;
                  return (
                    <button
                      key={key}
                      onClick={() => {
                        setSelectedBreathKey(key);
                        // Reset breaths completed when pattern changes
                        setBreathsCompleted(0);
                      }}
                      className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                        isSelected 
                          ? 'bg-[#F472B6]/10 border-[#F472B6]/40 shadow-inner' 
                          : 'bg-zinc-950/40 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-[11px] font-bold ${isSelected ? 'text-[#F472B6]' : 'text-neutral-200'}`}>
                          {item.name}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {item.inhale}-{item.hold1}-{item.exhale}-{item.hold2}s
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-relaxed font-sans mt-0.5">
                        {item.description}
                      </p>
                      <p className="text-[9px] text-[#6366F1] font-semibold mt-0.5 flex items-center gap-1 uppercase font-mono tracking-tight">
                        <Zap className="w-2.5 h-2.5" />
                        <span>{item.benefits}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* CONTROL PANEL 2: HORMONAL SYMPHONY AURA SELECT/SYNC */}
          <div className="bg-[#16161A] p-5 rounded-3xl border border-white/5 flex flex-col gap-4 text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#F472B6]" />
                <span className="text-xs font-black uppercase tracking-wider text-white">Hormone Class Auras</span>
              </div>

              {/* Auto Sync control toggle */}
              <button
                onClick={() => setAutoSync(!autoSync)}
                className={`py-1 px-3 border rounded-xl text-[10px] font-extrabold uppercase transition-all ${
                  autoSync 
                    ? 'bg-[#F472B6]/10 border-[#F472B6]/30 text-[#F472B6]' 
                    : 'bg-zinc-900 border-white/5 text-zinc-500 hover:text-white'
                }`}
              >
                {autoSync ? "🧬 Auto Active" : "🛠️ Manual"}
              </button>
            </div>

            <p className="text-[10px] text-zinc-400 leading-normal">
              Aura parameters change vector colors, speeds, and fractal density based on endocrine metrics. Enable Auto-Sync to match your current cycle calendar.
            </p>

            {/* Presets Grid Selection */}
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(AURA_PRESETS).map(([key, item]) => {
                const isSelected = activeAuraKey === key;
                return (
                  <button
                    key={key}
                    disabled={autoSync}
                    onClick={() => setActiveAuraKey(key)}
                    className={`p-3 rounded-2xl border flex flex-col text-left gap-1 select-none transition ${
                      isSelected 
                        ? 'bg-neutral-900 border-[#F472B6]/55 shadow-lg' 
                        : autoSync 
                          ? 'bg-zinc-950/20 border-white/5 opacity-55 cursor-not-allowed' 
                          : 'bg-zinc-950/40 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <span className={`text-[10px] font-bold ${isSelected ? 'text-[#F472B6]' : 'text-neutral-400'}`}>
                      {item.name}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-wider font-semibold">
                      {item.phaseMatch} Phase
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Presets visual explanation tooltip */}
            <div className="bg-neutral-950/40 p-3 rounded-2xl border border-white/5 text-[10px] leading-relaxed text-zinc-400">
              <span className="font-bold text-white block mb-0.5 uppercase tracking-wide font-mono">
                Current Aura Influence:
              </span>
              {AURA_PRESETS[activeAuraKey]?.description}
            </div>

          </div>

          {/* CONTROL PANEL 3: SOLFEGGIO BINAURAL ENTRAINMENT COHERENCE */}
          <div className="bg-[#16161A] p-5 rounded-3xl border border-white/5 flex flex-col gap-4 text-left">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#F472B6]" />
                <span className="text-xs font-black uppercase tracking-wider text-white">Solfeggio Frequency Sync</span>
              </div>

              {/* Audio mute active button */}
              <button
                onClick={handleToggleMute}
                className={`p-2 border rounded-xl transition ${
                  !isAudioMuted 
                    ? 'bg-[#F472B6] border-[#F472B6] text-black hover:opacity-90' 
                    : 'bg-zinc-900 border-white/10 text-zinc-400 hover:text-white'
                }`}
                title={isAudioMuted ? "Enable Solfeggio sound generator" : "Mute Solfeggio sound generator"}
              >
                {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            <p className="text-[10px] text-zinc-400 leading-normal">
              Activate the binaural Solfeggio audio drone. These soundwaves utilize harmonic resonance to assist neuro-somatic coherence and hormonal stress reduction (HRV stabilizer).
            </p>

            {/* Solfeggio frequencies tab selectors */}
            <div className="flex flex-col gap-2">
              {FREQUENCIES.map((freq, index) => {
                const isSelected = selectedFreqIndex === index;
                return (
                  <button
                    key={freq.hz}
                    onClick={() => handleFreqSelect(index)}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between text-left transition ${
                      isSelected 
                        ? 'bg-[#F472B6]/10 border-[#F472B6]/40' 
                        : 'bg-zinc-950/40 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className={`text-xs font-black ${isSelected ? 'text-[#F472B6]' : 'text-neutral-200'}`}>
                          {freq.hz} Hz
                        </span>
                        <span className="text-[9px] text-neutral-450 uppercase font-mono tracking-tight">
                          - {freq.name}
                        </span>
                      </div>
                      <p className="text-[9px] text-zinc-450 pt-0.5 leading-tight font-sans">
                        {freq.description}
                      </p>
                    </div>

                    {/* Simple live wave indicator if selected and playing */}
                    {isSelected && !isAudioMuted && (
                      <div className="flex gap-0.5 items-end h-3">
                        <span className="w-0.5 h-2 bg-[#F472B6] rounded-full animate-audio-pulse-1"></span>
                        <span className="w-0.5 h-3 bg-[#F472B6] rounded-full animate-audio-pulse-2"></span>
                        <span className="w-0.5 h-1.5 bg-[#F472B6] rounded-full animate-audio-pulse-3"></span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
