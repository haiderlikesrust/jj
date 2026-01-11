'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [spermInTestes, setSpermInTestes] = useState(0);
  const [spermInPenis, setSpermInPenis] = useState([]);
  const [isExploding, setIsExploding] = useState(false);
  const [explosionParticles, setExplosionParticles] = useState([]);
  const [phase, setPhase] = useState('filling'); // 'filling', 'traveling', 'exploding'
  const [throbScale, setThrobScale] = useState(1);
  const [screenShake, setScreenShake] = useState({ x: 0, y: 0 });
  const [splatMarks, setSplatMarks] = useState([]);
  const [newSpermAnimation, setNewSpermAnimation] = useState({ show: false, x: 0, y: 0, opacity: 0 });
  const [erectionProgress, setErectionProgress] = useState(1); // 0 = flaccid, 1 = erect
  const [speed, setSpeed] = useState(1); // Speed multiplier
  const [isPaused, setIsPaused] = useState(false);
  const [fapMode, setFapMode] = useState(false);
  const [fapProgress, setFapProgress] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const [lastMouseY, setLastMouseY] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [strokeDirection, setStrokeDirection] = useState(null); // 'up' or 'down'
  const [strokeSpeed, setStrokeSpeed] = useState(0);
  const [penisShake, setPenisShake] = useState(0);
  
  const TESTES_CAPACITY = 15;
  const PENIS_HEIGHT = 12;
  const FAP_THRESHOLD = 50; // Number of strokes needed (reduced for better UX)
  
  // Mouse tracking for fap mode with improved stroke detection
  useEffect(() => {
    if (!fapMode) return;
    
    const handleMouseMove = (e) => {
      const newY = e.clientY;
      const delta = newY - lastMouseY;
      
      // Calculate stroke speed
      const speed = Math.abs(delta);
      setStrokeSpeed(speed);
      
      // Detect stroke direction changes
      if (Math.abs(delta) > 10) {
        const newDirection = delta < 0 ? 'up' : 'down';
        
        // Count complete strokes (up then down or down then up)
        if (strokeDirection && strokeDirection !== newDirection) {
          setStrokeCount(prev => {
            const newCount = prev + 1;
            const progress = Math.min(100, (newCount / FAP_THRESHOLD) * 100);
            setFapProgress(progress);
            
            // Add sperm to testes based on progress
            if (newCount % 5 === 0 && spermInTestes < TESTES_CAPACITY) {
              setSpermInTestes(prev => Math.min(TESTES_CAPACITY, prev + 1));
            }
            
            // Shake penis based on stroke speed
            setPenisShake((Math.random() - 0.5) * speed * 0.5);
            setTimeout(() => setPenisShake(0), 100);
            
            // Trigger explosion when threshold reached
            if (newCount >= FAP_THRESHOLD) {
              triggerExplosion();
              return 0;
            }
            return newCount;
          });
        }
        
        setStrokeDirection(newDirection);
        setLastMouseY(newY);
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [fapMode, lastMouseY, strokeDirection, strokeSpeed, spermInTestes]);
  
  // Erection animation
  useEffect(() => {
    if (phase !== 'filling' || fapMode) return;
    
    let erectionFrame = 0;
    const erectionInterval = setInterval(() => {
      erectionFrame++;
      // Smooth erection animation
      const progress = Math.min(1, erectionFrame / 60);
      setErectionProgress(progress);
      
      if (erectionFrame >= 60) {
        clearInterval(erectionInterval);
      }
    }, 50);
    
    return () => clearInterval(erectionInterval);
  }, [phase, fapMode]);
  
  // Throbbing animation for penis during filling with smooth easing
  useEffect(() => {
    if ((phase !== 'filling' && !fapMode) || isPaused) return;
    
    let throbFrame = 0;
    const throbInterval = setInterval(() => {
      throbFrame++;
      // Smooth sine wave for natural throbbing
      const baseScale = fapMode ? 1 + (fapProgress / 100) * 0.2 : 1;
      const scale = baseScale + Math.sin(throbFrame * 0.1) * 0.05;
      setThrobScale(scale);
    }, 50);
    
    return () => clearInterval(throbInterval);
  }, [phase, isPaused, fapMode, fapProgress]);
  
  // Add sperm to testes every second with smooth animation
  useEffect(() => {
    if (phase !== 'filling' || isPaused || fapMode) return;
    
    const interval = setInterval(() => {
      setSpermInTestes(prev => {
        if (prev < TESTES_CAPACITY) {
          // Trigger new sperm animation with smooth fade in
          const isLeft = prev % 2 === 0;
          setNewSpermAnimation({
            show: true,
            x: isLeft ? 140 : 260,
            y: 420,
            opacity: 0
          });
          
          // Smooth fade in
          let fadeFrame = 0;
          const fadeInterval = setInterval(() => {
            fadeFrame++;
            setNewSpermAnimation(prev => ({
              ...prev,
              opacity: Math.min(1, fadeFrame / 20)
            }));
            
            if (fadeFrame >= 20) {
              clearInterval(fadeInterval);
              setTimeout(() => {
                setNewSpermAnimation({ show: false, x: 0, y: 0, opacity: 0 });
              }, 300);
            }
          }, 20);
          
          return prev + 1;
        }
        return prev;
      });
    }, 1000 / speed);
    
    return () => clearInterval(interval);
  }, [phase, isPaused, speed, fapMode]);
  
  // Check when testes are full and start traveling phase
  useEffect(() => {
    if (spermInTestes >= TESTES_CAPACITY && phase === 'filling' && !fapMode) {
      setPhase('traveling');
      startSpermTravel();
    }
  }, [spermInTestes, phase, fapMode]);
  
  // Animate sperm traveling up penis with smooth easing and wiggling
  const startSpermTravel = () => {
    const spermArray = Array.from({ length: TESTES_CAPACITY }, (_, i) => ({
      id: i,
      y: 350, // Start at bottom of shaft
      targetY: 90, // Target at glans
      progress: 0,
      wiggle: Math.random() * Math.PI * 2 // Random wiggle phase
    }));
    
    setSpermInPenis(spermArray);
    
    let travelFrame = 0;
    const travelInterval = setInterval(() => {
      travelFrame++;
      
      setSpermInPenis(prev => 
        prev.map(s => {
          // Smooth easing function for natural movement
          const easeOut = 1 - Math.pow(1 - s.progress, 3);
          const newY = 350 - (350 - s.targetY) * easeOut;
          
          // Update wiggle for realistic movement
          const newWiggle = s.wiggle + 0.2;
          
          return {
            ...s,
            y: newY,
            progress: Math.min(1, s.progress + 0.05 / speed),
            wiggle: newWiggle
          };
        })
      );
      
      // Check if all sperm reached tip
      if (travelFrame >= 40 * speed) {
        clearInterval(travelInterval);
        setTimeout(() => {
          triggerExplosion();
        }, 300);
      }
    }, 50);
  };
  
  // Trigger explosion with improved effects
  const triggerExplosion = () => {
    setPhase('exploding');
    setIsExploding(true);
    setFapMode(false);
    setFapProgress(0);
    setStrokeCount(0);
    
    // Create explosion particles with varied sizes and speeds
    const particles = [];
    for (let i = 0; i < 300; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 15;
      const size = 0.5 + Math.random() * 1.5; // Varied sizes
      particles.push({
        id: i,
        x: 200,
        y: 70,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        rotation: angle,
        life: 100 + Math.random() * 100,
        size: size,
        glow: Math.random() > 0.7, // Some particles have glow
        wiggle: Math.random() * Math.PI * 2
      });
    }
    setExplosionParticles(particles);
    
    // Create splat marks on screen edges
    const splats = [];
    for (let i = 0; i < 20; i++) {
      const side = Math.random() > 0.5 ? 'left' : 'right';
      splats.push({
        id: i,
        x: side === 'left' ? Math.random() * 100 : window.innerWidth - Math.random() * 100,
        y: Math.random() * window.innerHeight,
        size: 10 + Math.random() * 30,
        opacity: 1,
        scale: 0
      });
    }
    setSplatMarks(splats);
    
    // Animate splat marks with scale effect
    let splatFrame = 0;
    const splatInterval = setInterval(() => {
      splatFrame++;
      setSplatMarks(prev => 
        prev.map(s => ({
          ...s,
          scale: Math.min(1, s.scale + 0.1),
          opacity: Math.max(0, s.opacity - 0.02)
        })).filter(s => s.opacity > 0)
      );
      
      if (splatFrame >= 50) {
        clearInterval(splatInterval);
      }
    }, 30);
    
    // Screen shake effect with smooth decay
    let shakeFrame = 0;
    const shakeInterval = setInterval(() => {
      shakeFrame++;
      const decay = Math.max(0, 1 - shakeFrame / 30);
      setScreenShake({
        x: (Math.random() - 0.5) * 20 * decay,
        y: (Math.random() - 0.5) * 20 * decay
      });
      
      if (shakeFrame >= 30) {
        clearInterval(shakeInterval);
        setScreenShake({ x: 0, y: 0 });
      }
    }, 50);
    
    // Animate explosion with smooth physics
    let frame = 0;
    const animateExplosion = () => {
      frame++;
      
      setExplosionParticles(prev => 
        prev.map(p => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.15, // Gravity
          rotation: p.rotation + 0.1,
          wiggle: p.wiggle + 0.2,
          life: p.life - 1
        })).filter(p => p.life > 0)
      );
      
      if (frame < 250) {
        requestAnimationFrame(animateExplosion);
      } else {
        setTimeout(() => {
          resetAnimation();
        }, 1000);
      }
    };
    
    requestAnimationFrame(animateExplosion);
  };
  
  // Reset animation
  const resetAnimation = () => {
    setSpermInTestes(0);
    setSpermInPenis([]);
    setIsExploding(false);
    setExplosionParticles([]);
    setPhase('filling');
    setScreenShake({ x: 0, y: 0 });
    setSplatMarks([]);
    setThrobScale(1);
    setNewSpermAnimation({ show: false, x: 0, y: 0, opacity: 0 });
    setErectionProgress(0);
    setStrokeCount(0);
    setFapProgress(0);
    setStrokeDirection(null);
    setStrokeSpeed(0);
    setPenisShake(0);
  };
  
  // Manual explosion trigger
  const handleManualExplosion = () => {
    if (phase !== 'exploding') {
      triggerExplosion();
    }
  };
  
  return (
    <div style={{ 
      position: 'relative',
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center',
      minHeight: '100vh',
      width: '100vw',
      background: '#000',
      overflow: 'hidden',
      transform: `translate(${screenShake.x}px, ${screenShake.y}px)`,
      transition: 'transform 0.05s ease-out',
      cursor: fapMode ? 'none' : 'default'
    }}>
      {/* Splat marks on screen edges during explosion */}
      {splatMarks.map(s => (
        <div
          key={s.id}
          style={{
            position: 'absolute',
            left: `${s.x}px`,
            top: `${s.y}px`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            background: '#fff',
            borderRadius: '50%',
            opacity: s.opacity * 0.3,
            transform: `scale(${s.scale})`,
            pointerEvents: 'none',
            transition: 'opacity 0.1s ease-out, transform 0.1s ease-out'
          }}
        />
      ))}
      
      {/* Explosion particles */}
      {isExploding && explosionParticles.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}px`,
            top: `${p.y}px`,
            transform: `rotate(${p.rotation * 180 / Math.PI}deg) scale(${p.size})`,
            opacity: p.life / 100,
            pointerEvents: 'none',
            transition: 'opacity 0.05s ease-out',
            filter: p.glow ? 'drop-shadow(0 0 10px rgba(255,255,255,0.5))' : 'none'
          }}
        >
          <svg width="40" height="40" viewBox="-20 -20 40 40">
            <ellipse cx="0" cy="0" rx="8" ry="5" fill="#fff" />
            <path 
              d={`M-8,0 Q-20,${Math.sin(p.wiggle) * 3} -30,0`}
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}
      
      {/* New sperm animation when adding to testes */}
      {newSpermAnimation.show && (
        <div style={{
          position: 'absolute',
          left: `${newSpermAnimation.x}px`,
          top: `${newSpermAnimation.y}px`,
          opacity: newSpermAnimation.opacity,
          transition: 'opacity 0.1s ease-in',
          pointerEvents: 'none'
        }}>
          <svg width="20" height="20" viewBox="-10 -10 20 20">
            <ellipse cx="0" cy="0" rx="8" ry="5" fill="#fff" />
            <path d="M-8,0 Q-20,0 -30,0" fill="none" stroke="#fff" strokeWidth="2" />
          </svg>
        </div>
      )}
      
      {/* Main SVG Line Art */}
      {!isExploding && (
        <svg 
          viewBox="0 0 400 600" 
          style={{ 
            background: '#000',
            width: '400px',
            height: '600px',
            transition: 'transform 0.1s ease-out'
          }}
        >
          <defs>
            {/* Reusable sperm shape */}
            <g id="sperm">
              <ellipse cx="0" cy="0" rx="8" ry="5" fill="#fff" />
              <path d="M-8,0 Q-20,0 -30,0" fill="none" stroke="#fff" strokeWidth="2" />
            </g>
          </defs>
          
          {/* Testes Group (drawn first, behind penis) */}
          <g id="testes">
            {/* Left teste */}
            <ellipse 
              cx="140" 
              cy="420" 
              rx="50" 
              ry="40" 
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
            />
            
            {/* Right teste */}
            <ellipse 
              cx="260" 
              cy="420" 
              rx="50" 
              ry="40" 
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
            />
            
            {/* Epididymis (coiled tubes) */}
            <path 
              d="M90,420 Q70,410 90,400 Q110,390 90,380"
              fill="none" 
              stroke="#fff" 
              strokeWidth="1"
              opacity="0.7"
              strokeLinecap="round"
            />
            <path 
              d="M310,420 Q330,410 310,400 Q290,390 310,380"
              fill="none" 
              stroke="#fff" 
              strokeWidth="1"
              opacity="0.7"
              strokeLinecap="round"
            />
          </g>
          
          {/* Connection from testes to penis base */}
          <g id="connection">
            <path 
              d="M140,380 Q140,370 160,365 L240,365 Q260,370 260,380"
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path 
              d="M160,365 L160,350 L240,350 L240,365"
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
          
          {/* Penis Group with throbbing, erection, and fap shake */}
          <g id="penis" transform={`scale(${throbScale * erectionProgress}) translate(${penisShake}, 0)`} transform-origin="200 350">
            {/* Glans (tip) */}
            <path 
              d="M200,50 
                   Q200,30 220,50 
                   Q240,70 220,90 
                   Q200,110 180,90 
                   Q160,70 180,50 
                   Q200,30 200,50 Z"
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeLinejoin="round"
            />
            
            {/* Urethra opening */}
            <circle 
              cx="200" 
              cy="70" 
              r="3" 
              fill="#fff"
            />
            
            {/* Pre-ejaculation fluid */}
            {fapMode && fapProgress > 50 && (
              <circle 
                cx="200" 
                cy="70" 
                r="5" 
                fill="none" 
                stroke="#fff" 
                strokeWidth="1"
                opacity="0.5"
              />
            )}
            
            {/* Coronal ridge (mushroom head edge) */}
            <path 
              d="M180,90 Q200,100 220,90"
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeDasharray="4,2"
              strokeLinecap="round"
            />
            
            {/* Frenulum (V-shaped tissue under glans) */}
            <path 
              d="M190,90 Q200,95 210,90"
              fill="none" 
              stroke="#fff" 
              strokeWidth="1"
              opacity="0.7"
              strokeLinecap="round"
            />
            
            {/* Shaft */}
            <path 
              d="M180,90 L180,350 L220,350 L220,90"
              fill="none" 
              stroke="#fff" 
              strokeWidth="2"
              strokeLinecap="round"
            />
            
            {/* Veins */}
            <path 
              d="M185,120 Q190,200 185,280"
              fill="none" 
              stroke="#fff" 
              strokeWidth="1"
              opacity="0.5"
              strokeLinecap="round"
            />
            <path 
              d="M215,130 Q210,210 215,290"
              fill="none" 
              stroke="#fff" 
              strokeWidth="1"
              opacity="0.5"
              strokeLinecap="round"
            />
          </g>
          
          {/* Sperm in testes */}
          {spermInTestes > 0 && (
            <g id="sperm-in-testes">
              {Array.from({ length: spermInTestes }).map((_, i) => (
                <g 
                  key={i}
                  transform={`translate(${140 + (i % 2) * 120}, ${420})`}
                >
                  <use href="#sperm" />
                </g>
              ))}
            </g>
          )}
          
          {/* Sperm traveling up shaft with wiggling */}
          {phase === 'traveling' && spermInPenis.map(s => (
            <g 
              key={s.id}
              transform={`translate(200, ${s.y}) rotate(-90)`}
            >
              <ellipse 
                cx="0" 
                cy="0" 
                rx="8" 
                ry="5" 
                fill="#fff"
              />
              {/* Wiggling tail */}
              <path 
                d={`M-8,0 Q-20,${Math.sin(s.wiggle) * 3} -30,0`}
                fill="none" 
                stroke="#fff" 
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      )}
      
      {/* Controls */}
      {!isExploding && (
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          color: '#fff',
          fontFamily: 'Courier New, monospace',
          fontSize: '14px'
        }}>
          <button
            onClick={() => setFapMode(!fapMode)}
            style={{
              padding: '8px 16px',
              background: fapMode ? '#ff44ff' : '#4444ff',
              border: '2px solid #fff',
              color: '#fff',
              cursor: 'pointer',
              fontFamily: 'Courier New, monospace',
              fontSize: '14px'
            }}
          >
            {fapMode ? '✋ Fap Mode ON' : '✋ Fap Mode OFF'}
          </button>
          
          {!fapMode && (
            <>
              <button
                onClick={() => setIsPaused(!isPaused)}
                style={{
                  padding: '8px 16px',
                  background: isPaused ? '#ff4444' : '#44ff44',
                  border: '2px solid #fff',
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'Courier New, monospace',
                  fontSize: '14px'
                }}
              >
                {isPaused ? '▶ Resume' : '⏸ Pause'}
              </button>
              
              <button
                onClick={handleManualExplosion}
                style={{
                  padding: '8px 16px',
                  background: '#4444ff',
                  border: '2px solid #fff',
                  color: '#fff',
                  cursor: 'pointer',
                  fontFamily: 'Courier New, monospace',
                  fontSize: '14px'
                }}
              >
                💥 Explode
              </button>
              
              <div style={{ marginTop: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Speed: {speed.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  style={{
                    width: '100%',
                    cursor: 'pointer'
                  }}
                />
              </div>
            </>
          )}
          
          {fapMode && (
            <div style={{
              padding: '15px',
              background: 'rgba(255,255,255,0.1)',
              border: '2px solid #fff',
              borderRadius: '5px',
              minWidth: '200px'
            }}>
              <p style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>
                FAP MODE ACTIVE
              </p>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px' }}>
                Progress: {fapProgress.toFixed(0)}%
              </p>
              <div style={{
                width: '180px',
                height: '30px',
                background: '#333',
                border: '2px solid #fff',
                borderRadius: '5px',
                overflow: 'hidden',
                marginBottom: '10px'
              }}>
                <div style={{
                  width: `${fapProgress}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, #ff44ff, #ff88ff)`,
                  transition: 'width 0.1s ease-out',
                  boxShadow: fapProgress > 50 ? '0 0 10px rgba(255,68,255,0.5)' : 'none'
                }} />
              </div>
              <p style={{ margin: '0 0 5px 0', fontSize: '14px' }}>
                Strokes: {strokeCount}/{FAP_THRESHOLD}
              </p>
              <p style={{ margin: '0 0 5px 0', fontSize: '12px', opacity: 0.8 }}>
                Direction: {strokeDirection === 'up' ? '⬆️ UP' : strokeDirection === 'down' ? '⬇️ DOWN' : '⏸️ IDLE'}
              </p>
              <p style={{ margin: '0 0 5px 0', fontSize: '12px', opacity: 0.8 }}>
                Speed: {strokeSpeed.toFixed(0)} px/s
              </p>
              <p style={{ margin: '10px 0 0 0', fontSize: '11px', opacity: 0.6, fontStyle: 'italic' }}>
                Move mouse up & down rapidly!
              </p>
            </div>
          )}
        </div>
      )}
      
      {/* Status display */}
      {!isExploding && !fapMode && (
        <div style={{ 
          position: 'absolute',
          bottom: '40px',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          color: '#fff',
          fontFamily: 'Courier New, monospace',
          transition: 'opacity 0.3s ease-in-out'
        }}>
          <p style={{ 
            fontSize: '24px', 
            marginBottom: '15px',
            fontWeight: 'bold',
            letterSpacing: '1px'
          }}>
            {phase === 'filling' && 'FILLING TESTES...'}
            {phase === 'traveling' && 'SPERM TRAVELING UP!'}
          </p>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>
            Testes: {spermInTestes}/{TESTES_CAPACITY}
          </p>
          <p style={{ fontSize: '16px', opacity: 0.8 }}>
            Phase: {phase.toUpperCase()}
          </p>
        </div>
      )}
      
      {/* Explosion message */}
      {isExploding && (
        <div style={{ 
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#fff',
          fontSize: '72px',
          fontWeight: 'bold',
          zIndex: 1000,
          fontFamily: 'Courier New, monospace',
          textShadow: '4px 4px 0 #000',
          animation: 'pulse 0.5s ease-in-out infinite'
        }}>
          <p style={{ margin: 0 }}>EXPLOSION!</p>
        </div>
      )}
      
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
