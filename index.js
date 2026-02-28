// Setup scene, camera, and renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Sky blue
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowShadowMap;
document.getElementById("canvas-container").appendChild(renderer.domElement);

camera.position.z = 200;
camera.position.y = 100;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(100, 150, 100);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
scene.add(directionalLight);

// Point lights for extra illumination
const pointLight1 = new THREE.PointLight(0xff6b9d, 0.5);
pointLight1.position.set(-100, 100, 50);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x00ff88, 0.5);
pointLight2.position.set(100, 100, -50);
scene.add(pointLight2);

// Define different 3D object types
const objectTypes = [
  "cube",
  "sphere",
  "cone",
  "cylinder",
  "torus",
  "tetrahedron",
  "octahedron",
  "dodecahedron",
  "icosahedron"
];

// Color palette
const colors = [
  0xFF006E, 0xFB5607, 0xFFBE0B, 0x8338EC, 0x3A86FF,
  0x06FFB4, 0xFF006E, 0xFB5607, 0x38A169, 0xE63946,
  0xF77F00, 0x06D6A0, 0x118AB2, 0x073B4C, 0xEF476F,
  0xFFD166, 0x06D6A0, 0x118AB2, 0x90BE6D, 0xF8961E,
  0xFF006E, 0xC1121F, 0x003049, 0x90E0EF, 0x00B4D8
];

// Store objects
const objects = [];

// Function to create random 3D objects
function createRandomObject(x, y, z) {
  const objectType = objectTypes[Math.floor(Math.random() * objectTypes.length)];
  const size = 6 + Math.random() * 8;
  const color = colors[Math.floor(Math.random() * colors.length)];

  let geometry;

  switch (objectType) {
    case "cube":
      geometry = new THREE.BoxGeometry(size, size, size);
      break;
    case "sphere":
      geometry = new THREE.SphereGeometry(size / 2, 16, 16);
      break;
    case "cone":
      geometry = new THREE.ConeGeometry(size / 2, size, 8);
      break;
    case "cylinder":
      geometry = new THREE.CylinderGeometry(size / 2, size / 2, size, 8);
      break;
    case "torus":
      geometry = new THREE.TorusGeometry(size / 2, size / 4, 8, 16);
      break;
    case "tetrahedron":
      geometry = new THREE.TetrahedronGeometry(size / 2);
      break;
    case "octahedron":
      geometry = new THREE.OctahedronGeometry(size / 2);
      break;
    case "dodecahedron":
      geometry = new THREE.DodecahedronGeometry(size / 2);
      break;
    case "icosahedron":
      geometry = new THREE.IcosahedronGeometry(size / 2);
      break;
  }

  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: Math.random() * 0.5 + 0.2,
    metalness: Math.random() * 0.4 + 0.1
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  // Calculate bounding box for collision detection
  geometry.computeBoundingBox();
  const boundingBox = geometry.boundingBox;
  const objectRadius = Math.max(
    Math.abs(boundingBox.max.x - boundingBox.min.x),
    Math.abs(boundingBox.max.y - boundingBox.min.y),
    Math.abs(boundingBox.max.z - boundingBox.min.z)
  ) / 2;

  // Add physics data
  mesh.userData = {
    velocity: new THREE.Vector3(0, 0, 0),
    gravity: 0.3,
    bounceRestitution: 0.4,
    resting: false,
    startDelay: 0,
    isFalling: false,
    radius: objectRadius // Store object size for collision detection
  };

  scene.add(mesh);
  return mesh;
}

// Ground level constant
const groundLevel = 20;

// Create 500 objects scattered randomly in the sky
let objectCount = 0;
const skyHeight = 300; // Start objects high in sky
const scatterRange = 200; // Spread shapes horizontally but keep them piled

for (let i = 0; i < 500; i++) {
  // Completely random positions in a wide area
  const x = (Math.random() - 0.5) * scatterRange;
  const y = skyHeight + Math.random() * 150; // Random height in sky
  const z = (Math.random() - 0.5) * scatterRange;
  
  const obj = createRandomObject(x, y, z);
  // Stagger the falling like rain drops - each object falls with a delay
  obj.userData.startDelay = objectCount * 2; // 2 frames delay between each object for continuous rain
  objects.push(obj);
  objectCount++;
}

// Add ground plane (floor) - Striped brown floor
const groundGeometry = new THREE.PlaneGeometry(800, 800);

// Create a canvas texture for striped pattern
const canvas = document.createElement('canvas');
canvas.width = 512;
canvas.height = 512;
const ctx = canvas.getContext('2d');

// Light and dark brown colors
const lightBrown = '#A0826D'; // Light brown
const darkBrown = '#654321';   // Dark brown
const stripeWidth = 64; // Width of each stripe in pixels

// Draw alternating stripes
for (let i = 0; i < canvas.width / stripeWidth; i++) {
  ctx.fillStyle = i % 2 === 0 ? lightBrown : darkBrown;
  ctx.fillRect(i * stripeWidth, 0, stripeWidth, canvas.height);
}

// Create texture from canvas
const texture = new THREE.CanvasTexture(canvas);
texture.wrapS = THREE.RepeatWrapping;
texture.wrapT = THREE.RepeatWrapping;
texture.repeat.set(4, 4);

const groundMaterial = new THREE.MeshStandardMaterial({ 
  map: texture,
  roughness: 0.85,
  metalness: 0.1
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = groundLevel;
ground.receiveShadow = true;
scene.add(ground);

// Add walls to contain the shapes
const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x0d5f5a, roughness: 0.7 });
const wallHeight = 200;
const wallThickness = 1;
const floorSize = 800;

// Front wall
const frontWallGeometry = new THREE.BoxGeometry(floorSize, wallHeight, wallThickness);
const frontWall = new THREE.Mesh(frontWallGeometry, wallMaterial);
frontWall.position.set(0, groundLevel + wallHeight / 2, floorSize / 2);
frontWall.receiveShadow = true;
scene.add(frontWall);

// Back wall
const backWallGeometry = new THREE.BoxGeometry(floorSize, wallHeight, wallThickness);
const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
backWall.position.set(0, groundLevel + wallHeight / 2, -floorSize / 2);
backWall.receiveShadow = true;
scene.add(backWall);

// Left wall
const leftWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, floorSize);
const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
leftWall.position.set(-floorSize / 2, groundLevel + wallHeight / 2, 0);
leftWall.receiveShadow = true;
scene.add(leftWall);

// Right wall
const rightWallGeometry = new THREE.BoxGeometry(wallThickness, wallHeight, floorSize);
const rightWall = new THREE.Mesh(rightWallGeometry, wallMaterial);
rightWall.position.set(floorSize / 2, groundLevel + wallHeight / 2, 0);
rightWall.receiveShadow = true;
scene.add(rightWall);

// Bottom wall - prevent seeing under the floor
const bottomWallGeometry = new THREE.BoxGeometry(floorSize, wallThickness, floorSize);
const bottomWall = new THREE.Mesh(bottomWallGeometry, wallMaterial);
bottomWall.position.set(0, 0, 0);
bottomWall.receiveShadow = true;
scene.add(bottomWall);

// Mouse interaction
let mouse = { x: 0, y: 0 };
let frameCounter = 0;
document.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  frameCounter++;

  // Update each object
  objects.forEach((obj) => {
    // Check if it's time for this object to start falling
    if (frameCounter >= obj.userData.startDelay) {
      obj.userData.isFalling = true;
    }

    // Apply gravity and physics only after delay
    if (obj.userData.isFalling && !obj.userData.resting) {
      // Apply gravity
      obj.userData.velocity.y -= obj.userData.gravity;
      obj.position.y += obj.userData.velocity.y;

      // Collision with ground - check bottom of object, not center
      const objectBottom = obj.position.y - obj.userData.radius;
      if (objectBottom <= groundLevel) {
        // Place object exactly on ground surface
        obj.position.y = groundLevel + obj.userData.radius;
        obj.userData.velocity.y *= -obj.userData.bounceRestitution;
        
        // Stop bouncing when velocity is very small
        if (Math.abs(obj.userData.velocity.y) < 0.08) {
          obj.userData.velocity.y = 0;
          obj.userData.resting = true;
        }
      }
    }

    // Respawn objects that have been resting for a while to create continuous rain
    if (obj.userData.resting) {
      // Reset position to sky and make it fall again (centered pile)
      obj.position.x = (Math.random() - 0.5) * 200;
      obj.position.y = skyHeight + Math.random() * 150;
      obj.position.z = (Math.random() - 0.5) * 200;
      obj.userData.velocity.y = 0;
      obj.userData.resting = false;
      obj.userData.isFalling = false;
      obj.userData.startDelay = frameCounter + Math.floor(Math.random() * 20); // Random delay before next fall
    }
  });

  // Camera follows mouse smoothly
  camera.position.x += (mouse.x * 100 - camera.position.x) * 0.05;
  camera.position.y += (mouse.y * 80 - camera.position.y) * 0.05;

  renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
