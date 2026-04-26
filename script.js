// Poppy Playtime: Chapter 0 - Before the Factory
// 3D Horror Game Concept using Three.js

let scene, camera, renderer;
let flashlight;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let canJump = false;
let prevTime = performance.now();
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let sanity = 100;
let flashlightOn = true;
let gameStarted = false;
let currentObjective = "Find the factory entrance";
let collectedItems = [];
let dialogueActive = false;
let trees = [], buildings = [], props = [];
let fogDensity = 0.02;

init();
animate();

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050505);
    scene.fog = new THREE.FogExp2(0x050505, fogDensity);
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 1.7, 5);
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gameCanvas"), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    setupLighting();
    createEnvironment();
    setupControls();
    window.addEventListener("resize", onWindowResize);
    document.getElementById("startBtn").addEventListener("click", startGame);
}

function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x111111, 0.3);
    scene.add(ambientLight);
    flashlight = new THREE.SpotLight(0xffffee, 1.5, 50, Math.PI / 6, 0.5, 1);
    flashlight.position.set(0, 0, 0);
    flashlight.target.position.set(0, 0, -1);
    camera.add(flashlight);
    camera.add(flashlight.target);
    scene.add(camera);
    const moonLight = new THREE.DirectionalLight(0x4444ff, 0.2);
    moonLight.position.set(-10, 20, -10);
    scene.add(moonLight);
    const factoryGlow = new THREE.PointLight(0xff6600, 0.5, 100);
    factoryGlow.position.set(0, 10, -80);
    scene.add(factoryGlow);
}

function createEnvironment() {
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    createTrees();
    createBuildings();
    createProps();
    createFactorySilhouette();
}

function createTrees() {
    const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.4, 4, 6);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x2a1a0a });
    for (let i = 0; i < 30; i++) {
        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 2;
        treeGroup.add(trunk);
        const angle = Math.random() * Math.PI * 2;
        const radius = 20 + Math.random() * 60;
        treeGroup.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius - 20);
        scene.add(treeGroup);
        trees.push(treeGroup);
    }
}

function createBuildings() {
    const buildingMaterial = new THREE.MeshStandardMaterial({ color: 0x3a3a3a });
    for (let i = 0; i < 5; i++) {
        const w = 10 + Math.random() * 15, h = 15 + Math.random() * 20, d = 10 + Math.random() * 15;
        const geometry = new THREE.BoxGeometry(w, h, d);
        const building = new THREE.Mesh(geometry, buildingMaterial);
        building.position.set((Math.random() - 0.5) * 100, h / 2, (Math.random() - 0.5) * 100 - 50);
        scene.add(building);
        buildings.push(building);
    }
}

function createProps() {
    const carMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });
    for (let i = 0; i < 8; i++) {
        const carGroup = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(4, 1.5, 2), carMaterial);
        body.position.y = 0.75;
        carGroup.add(body);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1, 1.8), carMaterial);
        cabin.position.set(-0.5, 1.75, 0);
        carGroup.add(cabin);
        carGroup.position.set((Math.random() - 0.5) * 60, 0, (Math.random() - 0.5) * 60);
        scene.add(carGroup);
        props.push(carGroup);
    }
}

function createFactorySilhouette() {
    const factoryMaterial = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, emissive: 0x111111 });
    const factory = new THREE.Mesh(new THREE.BoxGeometry(40, 60, 30), factoryMaterial);
    factory.position.set(0, 30, -100);
    scene.add(factory);
    for (let i = 0; i < 3; i++) {
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 40, 8), factoryMaterial);
        stack.position.set((i - 1) * 15, 50, -100);
        scene.add(stack);
    }
    const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xff6600, transparent: true, opacity: 0.3 });
    for (let j = 0; j < 8; j++) {
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(3, 5), glowMaterial);
        glow.position.set((Math.random() - 0.5) * 35, 10 + Math.random() * 40, -84.9);
        scene.add(glow);
    }
}

function setupControls() {
    document.addEventListener("keydown", (e) => {
        if (e.code === "KeyW" || e.code === "ArrowUp") moveForward = true;
        if (e.code === "KeyS" || e.code === "ArrowDown") moveBackward = true;
        if (e.code === "KeyA" || e.code === "ArrowLeft") moveLeft = true;
        if (e.code === "KeyD" || e.code === "ArrowRight") moveRight = true;
        if (e.code === "Space" && canJump) { velocity.y += 10; canJump = false; }
        if (e.code === "KeyF") toggleFlashlight();
        if (e.code === "KeyE") interact();
    });
    document.addEventListener("keyup", (e) => {
        if (e.code === "KeyW" || e.code === "ArrowUp") moveForward = false;
        if (e.code === "KeyS" || e.code === "ArrowDown") moveBackward = false;
        if (e.code === "KeyA" || e.code === "ArrowLeft") moveLeft = false;
        if (e.code === "KeyD" || e.code === "ArrowRight") moveRight = false;
    });
    document.addEventListener("mousemove", (e) => {
        if (gameStarted && !dialogueActive) {
            camera.rotation.y -= e.movementX * 0.002;
            camera.rotation.x -= e.movementY * 0.002;
            camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x));
        }
    });
    renderer.domElement.addEventListener("click", () => { if (gameStarted) renderer.domElement.requestPointerLock(); });
}

function toggleFlashlight() {
    flashlightOn = !flashlightOn;
    flashlight.intensity = flashlightOn ? 1.5 : 0;
    document.getElementById("flashlightStatus").textContent = flashlightOn ? "ON" : "OFF";
}

function interact() {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycaster.intersectObjects(scene.children, true);
    if (intersects.length > 0 && intersects[0].distance < 3) {
        const obj = intersects[0].object;
        if (obj.name === "note") { showDialogue("Mysterious Note", "The factory... it calls to me."); collectItem("note", "📝", "Mysterious Note"); }
        else if (obj.name === "key") { showDialogue("Old Key", "This looks like a factory key."); collectItem("key", "🔑", "Factory Key"); updateObjective("Use the key to enter the factory"); }
    }
}

function showDialogue(speaker, text) {
    dialogueActive = true;
    document.getElementById("speakerName").textContent = speaker;
    document.getElementById("dialogueText").textContent = text;
    document.getElementById("dialogueBox").style.display = "block";
    setTimeout(() => { document.getElementById("dialogueBox").style.display = "none"; dialogueActive = false; }, 4000);
}

function collectItem(type, icon, name) {
    if (!collectedItems.includes(type)) {
        collectedItems.push(type);
        document.getElementById("keySlot").textContent = icon;
        document.getElementById("keyText").textContent = name;
    }
}

function updateObjective(obj) { document.getElementById("objectiveText").textContent = obj; }

function updateSanity(delta) {
    if (!flashlightOn) sanity -= delta * 2;
    const dist = camera.position.distanceTo(new THREE.Vector3(0, 0, -100));
    if (dist < 50) sanity -= delta * 3;
    sanity = Math.max(0, Math.min(100, sanity));
    document.getElementById("sanityFill").style.width = sanity + "%";
    document.getElementById("sanityText").textContent = Math.round(sanity) + "%";
    if (sanity < 30) scene.fog.density = 0.03 + (30 - sanity) * 0.001;
}

function updateLocation() {
    const dist = camera.position.distanceTo(new THREE.Vector3(0, 0, -100));
    let loc = "Abandoned Parking Lot";
    if (dist < 30) loc = "Factory Gates";
    else if (dist < 60) loc = "Approach Road";
    document.getElementById("locationText").textContent = loc;
}

function startGame() {
    document.getElementById("startScreen").style.display = "none";
    gameStarted = true;
    renderer.domElement.requestPointerLock();
    setTimeout(() => { showDialogue("???", "The factory... it has been abandoned for years. But tonight, something feels different."); }, 1000);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    if (gameStarted) {
        const time = performance.now();
        const delta = (time - prevTime) / 1000;
        velocity.x -= velocity.x * 10 * delta;
        velocity.z -= velocity.z * 10 * delta;
        velocity.y -= 9.8 * 2 * delta;
        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();
        if (moveForward || moveBackward) velocity.z -= direction.z * 100 * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * 100 * delta;
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        forward.y = 0; forward.normalize();
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        right.y = 0; right.normalize();
        camera.position.addScaledVector(forward, -velocity.z * delta);
        camera.position.addScaledVector(right, velocity.x * delta);
        camera.position.y += velocity.y * delta;
        if (camera.position.y < 1.7) { velocity.y = 0; camera.position.y = 1.7; canJump = true; }
        updateSanity(delta);
        updateLocation();
        trees.forEach((t, i) => { t.rotation.z = Math.sin(time * 0.001 + i) * 0.02; });
        prevTime = time;
    }
    renderer.render(scene, camera);
}
