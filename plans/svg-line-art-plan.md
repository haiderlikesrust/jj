# SVG Line Art Redesign Plan

## Overview
Convert the current ASCII art animation to SVG-based minimalist line art with black background.

## Current State Analysis

### ASCII Art Implementation
- Uses text characters (`|`, `/`, `\`, `(`, `)`, etc.) to create shapes
- Rendered in `<pre>` tag with monospace font
- Limited visual quality and flexibility
- Fixed size that doesn't scale well

### Animation Features (to preserve)
1. **Filling Phase**: Sperm added to testes every second
2. **Traveling Phase**: Sperm moves up the penis shaft
3. **Explosion Phase**: Particles explode across the screen
4. **Throbbing**: Penis pulses during filling
5. **Screen Shake**: Screen shakes during explosion
6. **Splat Marks**: White spots appear on screen edges

## SVG Redesign Architecture

### Component Structure
```
<svg viewBox="0 0 400 600" style="background: #000;">
  <!-- Penis Group -->
  <g id="penis">
    <!-- Glans (tip) -->
    <path d="..." />
    <!-- Coronal ridge -->
    <path d="..." />
    <!-- Shaft -->
    <path d="..." />
    <!-- Veins -->
    <path d="..." />
  </g>
  
  <!-- Testes Group -->
  <g id="testes">
    <!-- Left teste -->
    <ellipse cx="..." cy="..." rx="..." ry="..." />
    <!-- Right teste -->
    <ellipse cx="..." cy="..." rx="..." ry="..." />
    <!-- Epididymis -->
    <path d="..." />
  </g>
  
  <!-- Sperm Particles -->
  <g id="sperm-particles">
    <!-- Individual sperm -->
    <g class="sperm">
      <path d="..." />
    </g>
  </g>
</svg>
```

### SVG Elements Design

#### 1. Penis Glans (Tip)
```svg
<!-- Main glans shape -->
<path 
  d="M200,50 
       Q200,30 220,50 
       Q240,70 220,90 
       Q200,110 180,90 
       Q160,70 180,50 
       Q200,30 200,50 Z"
  fill="none" 
  stroke="#fff" 
  stroke-width="2"
/>

<!-- Urethra opening -->
<circle 
  cx="200" 
  cy="70" 
  r="3" 
  fill="#fff"
/>

<!-- Coronal ridge (mushroom edge) -->
<path 
  d="M180,90 Q200,100 220,90"
  fill="none" 
  stroke="#fff" 
  stroke-width="2"
  stroke-dasharray="4,2"
/>
```

#### 2. Penis Shaft
```svg
<!-- Main shaft -->
<path 
  d="M180,90 L180,350 L220,350 L220,90"
  fill="none" 
  stroke="#fff" 
  stroke-width="2"
/>

<!-- Veins (decorative) -->
<path 
  d="M185,120 Q190,200 185,280"
  fill="none" 
  stroke="#fff" 
  stroke-width="1"
  opacity="0.5"
/>
<path 
  d="M215,130 Q210,210 215,290"
  fill="none" 
  stroke="#fff" 
  stroke-width="1"
  opacity="0.5"
/>
```

#### 3. Testes
```svg
<!-- Left teste -->
<ellipse 
  cx="140" 
  cy="420" 
  rx="50" 
  ry="40" 
  fill="none" 
  stroke="#fff" 
  stroke-width="2"
/>

<!-- Right teste -->
<ellipse 
  cx="260" 
  cy="420" 
  rx="50" 
  ry="40" 
  fill="none" 
  stroke="#fff" 
  stroke-width="2"
/>

<!-- Epididymis (coiled tubes) -->
<path 
  d="M90,420 Q70,410 90,400 Q110,390 90,380"
  fill="none" 
  stroke="#fff" 
  stroke-width="1"
  opacity="0.7"
/>
<path 
  d="M310,420 Q330,410 310,400 Q290,390 310,380"
  fill="none" 
  stroke="#fff" 
  stroke-width="1"
  opacity="0.7"
/>
```

#### 4. Sperm Shape
```svg
<!-- Individual sperm -->
<g class="sperm">
  <!-- Head -->
  <ellipse 
    cx="0" 
    cy="0" 
    rx="8" 
    ry="5" 
    fill="#fff"
  />
  <!-- Tail -->
  <path 
    d="M-8,0 Q-20,0 -30,0"
    fill="none" 
    stroke="#fff" 
    stroke-width="2"
  />
</g>
```

### Animation Implementation

#### State Management
```javascript
const [spermInTestes, setSpermInTestes] = useState(0);
const [spermInPenis, setSpermInPenis] = useState([]);
const [isExploding, setIsExploding] = useState(false);
const [explosionParticles, setExplosionParticles] = useState([]);
const [phase, setPhase] = useState('filling');
const [throbScale, setThrobScale] = useState(1);
const [screenShake, setScreenShake] = useState({ x: 0, y: 0 });
const [splatMarks, setSplatMarks] = useState([]);
```

#### Throbbing Animation
```javascript
useEffect(() => {
  if (phase !== 'filling') return;
  
  const throbInterval = setInterval(() => {
    setThrobScale(prev => prev === 1 ? 1.05 : 1);
  }, 500);
  
  return () => clearInterval(throbInterval);
}, [phase]);

// Apply to SVG
<g id="penis" transform={`scale(${throbScale})`}>
```

#### Sperm in Testes
```javascript
// Render sperm inside testes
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
```

#### Sperm Traveling Up Shaft
```javascript
// Animate sperm position
const [spermPositions, setSpermPositions] = useState([]);

useEffect(() => {
  if (phase !== 'traveling') return;
  
  const travelInterval = setInterval(() => {
    setSpermPositions(prev => 
      prev.map(s => ({
        ...s,
        y: Math.max(90, s.y - 10) // Move up
      }))
    );
  }, 150);
  
  return () => clearInterval(travelInterval);
}, [phase]);

// Render traveling sperm
{spermPositions.map(s => (
  <g 
    key={s.id}
    transform={`translate(${200}, ${s.y}) rotate(-90)`}
  >
    <use href="#sperm" />
  </g>
))}
```

#### Explosion Particles
```javascript
// Create particles
const triggerExplosion = () => {
  const particles = [];
  for (let i = 0; i < 300; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 15;
    particles.push({
      id: i,
      x: 200,
      y: 70,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      rotation: angle,
      life: 100 + Math.random() * 100
    });
  }
  setExplosionParticles(particles);
};

// Animate particles
useEffect(() => {
  if (!isExploding) return;
  
  let frame = 0;
  const animate = () => {
    frame++;
    setExplosionParticles(prev => 
      prev.map(p => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        vy: p.vy + 0.1,
        rotation: p.rotation + 0.1,
        life: p.life - 1
      })).filter(p => p.life > 0)
    );
    
    if (frame < 250) {
      requestAnimationFrame(animate);
    }
  };
  
  requestAnimationFrame(animate);
}, [isExploding]);
```

#### Screen Shake
```javascript
// Apply shake to container
<div style={{
  transform: `translate(${screenShake.x}px, ${screenShake.y}px)`
}}>
  <svg>...</svg>
</div>
```

#### Splat Marks
```javascript
// Render splat marks
{splatMarks.map(s => (
  <circle
    key={s.id}
    cx={s.x}
    cy={s.y}
    r={s.size / 2}
    fill="#fff"
    opacity={s.opacity * 0.3}
  />
))}
```

## Implementation Steps

### Phase 1: Setup SVG Structure
1. Create base SVG component with viewBox
2. Define reusable sperm shape in `<defs>`
3. Create penis group with glans, shaft, veins
4. Create testes group with ellipses and epididymis

### Phase 2: Add Animations
1. Implement throbbing effect on penis group
2. Add sperm rendering in testes
3. Implement sperm traveling animation
4. Add explosion particle system

### Phase 3: Add Effects
1. Screen shake during explosion
2. Splat marks on screen edges
3. Smooth transitions between phases

### Phase 4: Polish
1. Optimize performance
2. Ensure responsive scaling
3. Test all animations
4. Refine visual quality

## Benefits of SVG Approach

1. **Clean Lines**: Smooth, professional appearance
2. **Scalable**: Works on any screen size
3. **Flexible**: Easy to modify and animate
4. **Performant**: Better than ASCII for complex animations
5. **Maintainable**: Clear structure and separation of concerns

## Estimated Complexity
- **Low-Medium**: SVG is well-supported and easy to work with
- **Time**: 2-3 hours for full implementation
- **Risk**: Low - SVG is stable technology

## Next Steps
1. Review and approve this plan
2. Begin Phase 1 implementation
3. Test each phase before proceeding
4. Final polish and optimization
