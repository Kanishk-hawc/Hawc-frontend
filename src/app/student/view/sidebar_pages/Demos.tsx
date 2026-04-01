import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../auth/AuthContext';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { 
  Atom, 
  FlaskConical, 
  Binary, 
  Dna, 
  PawPrint, 
  Maximize2, 
  Cpu, 
  Activity, 
  Settings2, 
  Zap,
  Box,
  Lock
} from 'lucide-react';

interface SubjectData {
  title: string;
  description: string;
  color: string;
  icon: React.ReactNode;
  darkColor: string;
  modelConfig: {
    type: string;
    properties?: any;
  };
}

interface SubjectCardProps {
  subject: SubjectData;
  isSelected: boolean;
  onClick: () => void;
  isDarkMode: boolean;
}

interface SceneProps {
  subject: SubjectData | null;
}

const subjects: SubjectData[] = [
  {
    title: "Physics",
    description: "Explore the laws of motion, energy, and forces that govern our universe.",
    color: "emerald",
    darkColor: "emerald",
    icon: <Atom size={20} />,
    modelConfig: {
      type: "solarSystem",
      properties: { showOrbits: true, planetCount: 6 }
    }
  },
  {
    title: "Chemistry",
    description: "Discover elements, compounds, and reactions that form the basis of matter.",
    color: "blue",
    darkColor: "blue",
    icon: <FlaskConical size={20} />,
    modelConfig: {
      type: "molecule",
      properties: {
        atoms: ["C", "H", "H", "H", "H"],
        bonds: [[0, 1], [0, 2], [0, 3], [0, 4]]
      }
    }
  },
  {
    title: "Mathematics",
    description: "Dive into numbers, equations, and patterns that describe our world.",
    color: "purple",
    darkColor: "purple",
    icon: <Binary size={20} />,
    modelConfig: {
      type: "geometricShapes",
      properties: { shapes: ["sphere", "cube", "cone", "torus"] }
    }
  },
  {
    title: "Biology",
    description: "Study living organisms, their structure, function, and evolution.",
    color: "rose",
    darkColor: "rose",
    icon: <Dna size={20} />,
    modelConfig: {
      type: "dna",
      properties: { helixCount: 2, basePairs: 10 }
    }
  },
  {
    title: "Zoology",
    description: "Learn about animal life, classification, behavior, and habitats.",
    color: "amber",
    darkColor: "amber",
    icon: <PawPrint size={20} />,
    modelConfig: {
      type: "animalCell",
      properties: { showOrganelles: true }
    }
  }
];

const SubjectCard: React.FC<SubjectCardProps> = ({ subject, isSelected, onClick, isDarkMode }) => {
  const colorMap: Record<string, string> = {
    emerald: isSelected ? "bg-emerald-500 shadow-emerald-500/30" : isDarkMode ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
    blue: isSelected ? "bg-blue-500 shadow-blue-500/30" : isDarkMode ? "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20" : "bg-blue-50 text-blue-600 hover:bg-blue-100",
    purple: isSelected ? "bg-purple-500 shadow-purple-500/30" : isDarkMode ? "bg-purple-500/10 text-purple-500 hover:bg-purple-500/20" : "bg-purple-50 text-purple-600 hover:bg-purple-100",
    rose: isSelected ? "bg-rose-500 shadow-rose-500/30" : isDarkMode ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20" : "bg-rose-50 text-rose-600 hover:bg-rose-100",
    amber: isSelected ? "bg-amber-500 shadow-amber-500/30" : isDarkMode ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20" : "bg-amber-50 text-amber-600 hover:bg-amber-100",
  };

  return (
    <button 
      onClick={onClick}
      className={`p-5 rounded-3xl transition-all duration-500 flex flex-col items-center gap-3 border transition-all active:scale-95 ${colorMap[subject.color]} ${isSelected ? 'text-white -translate-y-1' : isDarkMode ? 'border-white/5' : 'border-gray-100'}`}
    >
      <div className={`p-3 rounded-2xl ${isSelected ? 'bg-white/20' : isDarkMode ? 'bg-white/5 shadow-inner' : 'bg-white shadow-sm'}`}>
        {subject.icon}
      </div>
      <h3 className="text-xs font-black uppercase tracking-widest">{subject.title}</h3>
    </button>
  );
};

const Scene: React.FC<SceneProps> = ({ subject }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationRef = useRef<number | null>(null);
  const [animationSpeed, setAnimationSpeed] = useState(1);

  const createCylinderBetweenPoints = (scene: THREE.Scene, p1: THREE.Vector3, p2: THREE.Vector3, radius: number, color: number) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 8);
    const mat = new THREE.MeshPhongMaterial({ color });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5));
    mesh.lookAt(p2);
    mesh.rotateX(Math.PI / 2);
    scene.add(mesh);
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    camera.position.z = 6;
    cameraRef.current = camera;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    mountRef.current.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;
    const amb = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 1);
    dir.position.set(5, 5, 5);
    scene.add(dir);

    const handleResize = () => {
      if (!mountRef.current || !camera || !renderer) return;
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (mountRef.current && renderer.domElement) mountRef.current.removeChild(renderer.domElement);
      renderer.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !subject) return;
    while (sceneRef.current.children.length > 2) sceneRef.current.remove(sceneRef.current.children[2]);
    
    if (subject.modelConfig.type === "solarSystem") {
      const sunGeo = new THREE.SphereGeometry(1, 48, 48);
      const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
      sceneRef.current.add(new THREE.Mesh(sunGeo, sunMat));
      [2, 3, 4].forEach((d, i) => {
        const pGeo = new THREE.SphereGeometry(0.2 + i*0.1, 32, 24);
        const pMat = new THREE.MeshPhongMaterial({ color: 0x4488ff });
        const p = new THREE.Mesh(pGeo, pMat);
        p.position.x = d * 1.5;
        sceneRef.current?.add(p);
      });
    } else if (subject.modelConfig.type === "dna") {
       const dnaGroup = new THREE.Group();
       for(let i=0; i<15; i++) {
          const y = i * 0.4 - 3;
          const a = i * 0.5;
          const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshPhongMaterial({color: 0xec4899}));
          const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.15), new THREE.MeshPhongMaterial({color: 0x3b82f6}));
          s1.position.set(Math.cos(a), y, Math.sin(a));
          s2.position.set(Math.cos(a+Math.PI), y, Math.sin(a+Math.PI));
          dnaGroup.add(s1, s2);
          createCylinderBetweenPoints(dnaGroup as any, s1.position, s2.position, 0.04, 0xffffff);
       }
       sceneRef.current.add(dnaGroup);
    } else {
        const boxGeo = new THREE.IcosahedronGeometry(2, 1);
        const boxMat = new THREE.MeshPhongMaterial({ color: 0x10b981, wireframe: true });
        sceneRef.current.add(new THREE.Mesh(boxGeo, boxMat));
    }
  }, [subject]);

  return (
    <div className="relative group/scene">
      <div ref={mountRef} className="w-full h-[500px] rounded-[32px] overflow-hidden cursor-move" />
      <div className="absolute top-6 left-6 flex flex-col gap-3 pointer-events-none">
          <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 border border-white/10 rounded-2xl animate-in slide-in-from-left-4 duration-500">
             <Activity size={16} className="text-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none mt-0.5">Simulation Active</span>
          </div>
          <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-4 py-2 border border-white/10 rounded-2xl animate-in slide-in-from-left-6 duration-700">
             <Cpu size={16} className="text-blue-500" />
             <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none mt-0.5">Render Engine: WebGL 2.0</span>
          </div>
      </div>
      <div className="absolute bottom-6 right-6 flex flex-col items-end gap-3 transition-opacity group-hover/scene:opacity-100">
          <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-3xl flex items-center gap-4">
             <div className="flex flex-col">
                <span className="text-[9px] font-black text-gray-500 tracking-tighter mb-1 uppercase">Temporal Speed</span>
                <input 
                  type="range" min="0.1" max="2" step="0.1" value={animationSpeed} 
                  onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-500" 
                />
             </div>
             <div className="p-2.5 rounded-xl bg-white/5 text-emerald-500">
                <Zap size={18} />
             </div>
          </div>
      </div>
    </div>
  );
};

const SciencePage: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<SubjectData>(subjects[0]);
  const bgColor = isDarkMode ? "bg-transparent text-white" : "bg-white text-gray-900";

  return (
    <div className={`min-h-screen p-6 md:p-10 transition-colors duration-500 ${bgColor} relative overflow-hidden flex flex-col`}>
      <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className={`max-w-7xl mx-auto flex-1 flex flex-col transition-all duration-700 ${!user ? 'blur-[8px] pointer-events-none grayscale-[0.5]' : ''}`}>
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
               {/* <span className="h-0.5 w-8 bg-emerald-500 rounded-full"></span>
               <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Virtual Laboratory</h2> */}
            </div>
            <h1 className="text-5xl font-black mb-3 tracking-tighter underline decoration-emerald-500/30 underline-offset-8">Deep <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Simulation</span></h1>
            <p className={`text-sm font-medium max-w-lg leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Synthesizing complex scientific concepts into interactive spatial models. Explore the structural integrity of reality in our immersive 3D sandbox.
            </p>
          </div>
          <div className={`flex items-center gap-2 px-6 py-3 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-100'}`}>
             <Settings2 size={18} className="text-gray-500" />
             <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Environment Ver. 4.8.2</span>
          </div>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          {subjects.map((sub) => (
            <SubjectCard 
              key={sub.title} 
              subject={sub} 
              isSelected={selectedSubject.title === sub.title} 
              onClick={() => setSelectedSubject(sub)}
              isDarkMode={isDarkMode}
            />
          ))}
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3">
                <div className={`relative rounded-[40px] p-2 overflow-hidden border ${isDarkMode ? 'bg-white/5 border-white/10 shadow-2xl' : 'bg-gray-100 border-gray-200'}`}>
                   <div className={`absolute inset-0 rounded-[38px] ${isDarkMode ? 'bg-black' : 'bg-gray-50'}`}></div>
                   <Scene subject={selectedSubject} />
                   <button className="absolute top-8 right-8 p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-all">
                      <Maximize2 size={20} />
                   </button>
                </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
                <div className={`p-8 rounded-[40px] border h-full flex flex-col ${isDarkMode ? 'bg-white/5 border-white/10 shadow-xl' : 'bg-white border-gray-100 shadow-lg'}`}>
                   <div className="flex items-center gap-3 mb-6">
                      <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                      <h3 className="text-xl font-black uppercase tracking-tight tracking-widest">Metadata</h3>
                   </div>
                   
                   <div className="space-y-6 flex-1">
                      <div>
                         <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Subject Title</p>
                         <p className={`text-2xl font-black tracking-tight ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedSubject.title}</p>
                      </div>
                      
                      <div>
                         <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Structural Hypothesis</p>
                         <p className={`text-sm leading-relaxed font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {selectedSubject.description}
                         </p>
                      </div>

                      <div className={`p-5 rounded-3xl border space-y-4 ${isDarkMode ? 'bg-black/40 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                         <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gray-400">Spatial Ref</span>
                            <span className="text-xs font-mono text-emerald-500">X:0.22 Y:0.89</span>
                         </div>
                         <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-gray-400">Atomic Scale</span>
                            <span className="text-xs font-mono text-emerald-500">1:40,000</span>
                         </div>
                      </div>
                   </div>

                   <button className="mt-8 w-full py-4 rounded-2xl bg-emerald-500 text-white font-black uppercase tracking-widest text-xs hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group">
                      <Box size={16} className="group-hover:rotate-12 transition-transform" />
                      Expand Simulation
                   </button>
                </div>
            </div>
        </div>
      </div>

      {/* Locked Overlay */}
      {!user && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
           <div className={`absolute inset-0 ${isDarkMode ? 'bg-black/60' : 'bg-white/60'} backdrop-blur-[2px]`}></div>
           <div className="relative transform-gpu animate-in zoom-in-95 fade-in duration-500 flex flex-col items-center">
              <div className="w-40 h-40 relative flex items-center justify-center">
                 <div className="absolute inset-0 bg-emerald-500/20 blur-[60px] rounded-full animate-pulse"></div>
                 <div className="w-24 h-24 bg-[#1a1a1c] border border-white/10 rounded-[32px] flex items-center justify-center relative shadow-2xl">
                    <Lock size={48} className="text-emerald-500" />
                 </div>
              </div>
              <div className="text-center mt-6">
                 <p className="text-gray-400 max-w-sm font-medium">Please sign in to your dashboard to unlock advanced practice modules and performance tracking.</p>
                 <button 
                  onClick={() => window.location.href = '/login'}
                  className="mt-8 px-10 py-4 bg-emerald-500 text-white rounded-2xl font-black tracking-widest text-xs uppercase shadow-xl shadow-emerald-500/30 hover:bg-emerald-400 transition-all hover:-translate-y-1"
                 >
                   Login Now
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SciencePage;