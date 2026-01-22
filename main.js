/**
 * Particle Morph: Bottle → Bell
 * Scroll-based 3D particle transformation with particle scatter hover effect
 */

// ===== Configuration =====
const CONFIG = {
    particleCount: 8000,
    particleSize: 3,
    morphSpeed: 0.1,
    hoverRadius: 120,       // Radius of hover influence
    hoverStrength: 40,      // How much particles scatter
    hoverSmoothing: 0.08    // How smoothly particles return
};

// ===== Global Variables =====
let scene, camera, renderer, particles;
let bottlePositions = [];
let bellPositions = [];
let particleOffsets = [];   // Store current offset for each particle
let currentMorphProgress = 0;
let targetMorphProgress = 0;

// Mouse tracking in 3D space
let mouseWorld = new THREE.Vector3(0, 0, 0);
let targetMouseWorld = new THREE.Vector3(0, 0, 0);

// ===== Initialize =====
function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Camera
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        1,
        5000
    );
    camera.position.z = 500;

    // Renderer
    const container = document.getElementById('canvas-container');
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Initialize particle offsets
    for (let i = 0; i < CONFIG.particleCount; i++) {
        particleOffsets.push({ x: 0, y: 0, z: 0 });
    }

    // Generate shapes
    generateBottlePositions();
    generateBellPositions();

    // Create particles
    createParticles();

    // Events
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('scroll', onScroll);
    window.addEventListener('mousemove', onMouseMove);

    // Start animation
    animate();
}

// ===== Generate Bottle Shape =====
function generateBottlePositions() {
    bottlePositions = [];
    const count = CONFIG.particleCount;

    for (let i = 0; i < count; i++) {
        const t = i / count;
        let x, y, z;
        const noise = (Math.random() - 0.5) * 3;

        if (t < 0.12) {
            const neckT = t / 0.12;
            const radius = 25 + neckT * 15;
            const angle = Math.random() * Math.PI * 2;

            x = Math.cos(angle) * radius + noise;
            y = 150 - neckT * 50 + noise;
            z = Math.sin(angle) * radius + noise;
        } else if (t < 0.22) {
            const shoulderT = (t - 0.12) / 0.10;
            const radius = 40 + shoulderT * 60;
            const angle = Math.random() * Math.PI * 2;

            x = Math.cos(angle) * radius + noise;
            y = 100 - shoulderT * 40 + noise;
            z = Math.sin(angle) * radius + noise;
        } else if (t < 0.88) {
            const bodyT = (t - 0.22) / 0.66;
            const radius = 100 + Math.sin(bodyT * Math.PI) * 8;
            const angle = Math.random() * Math.PI * 2;

            x = Math.cos(angle) * radius + noise;
            y = 60 - bodyT * 220 + noise;
            z = Math.sin(angle) * radius + noise;
        } else {
            const baseT = (t - 0.88) / 0.12;
            const angle = Math.random() * Math.PI * 2;
            const fillRadius = Math.random() * 100;

            x = Math.cos(angle) * fillRadius + noise;
            y = -160 - baseT * 10 + noise;
            z = Math.sin(angle) * fillRadius + noise;
        }

        bottlePositions.push(x, y, z);
    }
}

// ===== Generate Bell Shape =====
function generateBellPositions() {
    bellPositions = [];
    const count = CONFIG.particleCount;

    for (let i = 0; i < count; i++) {
        const t = i / count;
        let x, y, z;
        const noise = (Math.random() - 0.5) * 3;

        if (t < 0.05) {
            const handleT = t / 0.05;
            const angle = handleT * Math.PI * 2;
            const loopRadius = 20;

            x = Math.cos(angle) * loopRadius + noise;
            y = 170 + Math.sin(angle) * 25 + noise;
            z = noise * 2;
        } else if (t < 0.25) {
            const domeT = (t - 0.05) / 0.20;
            const phi = domeT * Math.PI * 0.5;
            const theta = Math.random() * Math.PI * 2;
            const radius = 70 * Math.sin(phi);

            x = radius * Math.cos(theta) + noise;
            y = 140 - 70 * (1 - Math.cos(phi)) + noise;
            z = radius * Math.sin(theta) + noise;
        } else if (t < 0.55) {
            const bodyT = (t - 0.25) / 0.30;
            const radius = 70 + bodyT * 40;
            const angle = Math.random() * Math.PI * 2;

            x = Math.cos(angle) * radius + noise;
            y = 70 - bodyT * 120 + noise;
            z = Math.sin(angle) * radius + noise;
        } else if (t < 0.90) {
            const flareT = (t - 0.55) / 0.35;
            const radius = 110 + flareT * 80 + Math.pow(flareT, 2) * 30;
            const angle = Math.random() * Math.PI * 2;

            x = Math.cos(angle) * radius + noise;
            y = -50 - flareT * 110 + noise;
            z = Math.sin(angle) * radius + noise;
        } else {
            const lipT = (t - 0.90) / 0.10;
            const baseRadius = 220;
            const angle = Math.random() * Math.PI * 2;
            const lipThickness = 20;
            const radiusOffset = (Math.random() - 0.5) * lipThickness;

            x = Math.cos(angle) * (baseRadius + radiusOffset) + noise;
            y = -160 - lipT * 10 + noise;
            z = Math.sin(angle) * (baseRadius + radiusOffset) + noise;
        }

        bellPositions.push(x, y, z);
    }
}

// ===== Create Particle System =====
function createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(CONFIG.particleCount * 3);

    for (let i = 0; i < CONFIG.particleCount; i++) {
        positions[i * 3] = bottlePositions[i * 3];
        positions[i * 3 + 1] = bottlePositions[i * 3 + 1];
        positions[i * 3 + 2] = bottlePositions[i * 3 + 2];
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Create circular texture for particles
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.6)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
        size: CONFIG.particleSize,
        sizeAttenuation: true,
        map: texture,
        color: 0xffffff,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true
    });

    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

// ===== Update Particles =====
function updateParticles() {
    if (!particles) return;

    const positions = particles.geometry.attributes.position.array;

    // Smooth morph transition
    currentMorphProgress += (targetMorphProgress - currentMorphProgress) * CONFIG.morphSpeed;

    // Smooth mouse world position
    mouseWorld.x += (targetMouseWorld.x - mouseWorld.x) * 0.1;
    mouseWorld.y += (targetMouseWorld.y - mouseWorld.y) * 0.1;

    for (let i = 0; i < CONFIG.particleCount; i++) {
        const i3 = i * 3;

        // Base position from morph
        const baseX = bottlePositions[i3] + (bellPositions[i3] - bottlePositions[i3]) * currentMorphProgress;
        const baseY = bottlePositions[i3 + 1] + (bellPositions[i3 + 1] - bottlePositions[i3 + 1]) * currentMorphProgress;
        const baseZ = bottlePositions[i3 + 2] + (bellPositions[i3 + 2] - bottlePositions[i3 + 2]) * currentMorphProgress;

        // Calculate distance from mouse (in 2D, X and Y)
        const dx = baseX - mouseWorld.x;
        const dy = baseY - mouseWorld.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Target offset based on mouse proximity
        let targetOffsetX = 0;
        let targetOffsetY = 0;
        let targetOffsetZ = 0;

        if (dist < CONFIG.hoverRadius) {
            // Smooth falloff using cosine
            const falloff = (Math.cos((dist / CONFIG.hoverRadius) * Math.PI) + 1) * 0.5;
            const strength = falloff * CONFIG.hoverStrength;

            if (dist > 0.1) {
                // Push away from mouse
                targetOffsetX = (dx / dist) * strength;
                targetOffsetY = (dy / dist) * strength;
                // Add some Z displacement for depth effect
                targetOffsetZ = strength * 0.5 * (Math.random() - 0.5);
            }
        }

        // Smoothly interpolate offsets
        particleOffsets[i].x += (targetOffsetX - particleOffsets[i].x) * CONFIG.hoverSmoothing;
        particleOffsets[i].y += (targetOffsetY - particleOffsets[i].y) * CONFIG.hoverSmoothing;
        particleOffsets[i].z += (targetOffsetZ - particleOffsets[i].z) * CONFIG.hoverSmoothing;

        // Apply base position + offset
        positions[i3] = baseX + particleOffsets[i].x;
        positions[i3 + 1] = baseY + particleOffsets[i].y;
        positions[i3 + 2] = baseZ + particleOffsets[i].z;
    }

    particles.geometry.attributes.position.needsUpdate = true;
}

// ===== Window Resize =====
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ===== Scroll Handler =====
function onScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = Math.min(scrollTop / docHeight, 1);

    targetMorphProgress = scrollPercent;
}

// ===== Mouse Move Handler =====
function onMouseMove(event) {
    // Convert mouse to normalized device coordinates
    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    // Convert to world coordinates at z=0
    const vector = new THREE.Vector3(mouseX, mouseY, 0.5);
    vector.unproject(camera);

    const dir = vector.sub(camera.position).normalize();
    const distance = -camera.position.z / dir.z;
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));

    targetMouseWorld.x = pos.x;
    targetMouseWorld.y = pos.y;
}

// ===== Animation Loop =====
function animate() {
    requestAnimationFrame(animate);

    // Update particle morph and hover
    updateParticles();

    // Slow auto-rotation
    if (particles) {
        particles.rotation.y += 0.002;
    }

    renderer.render(scene, camera);
}

// ===== Start =====
document.addEventListener('DOMContentLoaded', init);
