// k-Nearest Neighbors 3D Interactive Demo
class KNNVisualization {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.trainingItems = [];
        this.testItems = [];
        this.connectionLines = [];
        this.kValue = 5;
        this.animationId = null;
        
        this.init();
        this.setupEventListeners();
        this.createInitialItems();
        this.animate();
    }

    init() {
        const container = document.getElementById('canvas-container');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 50, 200);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(30, 30, 30);

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 20;
        this.controls.maxDistance = 100;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xa78bfa, 1);
        directionalLight1.position.set(10, 10, 10);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0x10b981, 0.5);
        directionalLight2.position.set(-10, -10, -10);
        this.scene.add(directionalLight2);

        const pointLight = new THREE.PointLight(0xffffff, 1, 100);
        pointLight.position.set(0, 20, 0);
        this.scene.add(pointLight);

        // Create grid and axes
        this.createGrid();
        this.createAxes();
        this.createParticleBackground();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createGrid() {
        const gridHelper = new THREE.GridHelper(60, 30, 0x667eea, 0x444466);
        gridHelper.position.y = -15;
        this.scene.add(gridHelper);
    }

    createAxes() {
        const axesHelper = new THREE.AxesHelper(25);
        this.scene.add(axesHelper);

        // Add axis labels
        const loader = new THREE.FontLoader();
        // We'll skip font loading for simplicity and use spheres as markers
    }

    createParticleBackground() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 500;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 100;
            positions[i + 1] = (Math.random() - 0.5) * 100;
            positions[i + 2] = (Math.random() - 0.5) * 100;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xa78bfa,
            size: 0.3,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(particles);
    }

    createInitialItems() {
        const count = parseInt(document.getElementById('items-slider').value);
        this.createTrainingItems(count);
        this.updateStats();
    }

    createTrainingItems(count) {
        // Clear existing training items
        this.trainingItems.forEach(item => this.scene.remove(item.mesh));
        this.trainingItems = [];

        // Create two categories of items
        const categoryACount = Math.floor(count / 2);
        const categoryBCount = count - categoryACount;

        // Category A (Blue) - clustered around one area
        for (let i = 0; i < categoryACount; i++) {
            const position = new THREE.Vector3(
                -10 + Math.random() * 15,
                Math.random() * 20 - 10,
                -10 + Math.random() * 15
            );
            this.createTrainingItem(position, 0x3b82f6, 'A');
        }

        // Category B (Green) - clustered around another area
        for (let i = 0; i < categoryBCount; i++) {
            const position = new THREE.Vector3(
                5 + Math.random() * 15,
                Math.random() * 20 - 10,
                5 + Math.random() * 15
            );
            this.createTrainingItem(position, 0x10b981, 'B');
        }
    }

    createTrainingItem(position, color, category) {
        const geometry = new THREE.SphereGeometry(0.5, 16, 16);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.2,
            shininess: 100
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);

        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(0.7, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);

        this.scene.add(mesh);

        const item = {
            mesh: mesh,
            position: position.clone(),
            category: category,
            color: color,
            isNeighbor: false
        };

        this.trainingItems.push(item);
        return item;
    }

    addTestItem() {
        // Random position for test item
        const position = new THREE.Vector3(
            Math.random() * 30 - 15,
            Math.random() * 20 - 10,
            Math.random() * 30 - 15
        );

        const geometry = new THREE.SphereGeometry(0.8, 20, 20);
        const material = new THREE.MeshPhongMaterial({
            color: 0xf59e0b,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.3,
            shininess: 100
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.copy(position);

        // Add animated glow
        const glowGeometry = new THREE.SphereGeometry(1.2, 20, 20);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);

        this.scene.add(mesh);

        const testItem = {
            mesh: mesh,
            position: position.clone(),
            glow: glow
        };

        this.testItems.push(testItem);
        this.updateStats();

        // Animate camera to focus on new test item
        this.animateCameraTo(position);

        // Show notification
        this.showNotification('Test item added! Click "Find k Neighbors" to see similar items.');
    }

    findKNearest() {
        if (this.testItems.length === 0) {
            this.showNotification('Please add a test item first!');
            return;
        }

        // Clear previous connections and reset colors
        this.clearConnections();
        this.resetItemColors();

        const testItem = this.testItems[this.testItems.length - 1];
        const k = this.kValue;

        // Calculate distances to all training items
        const distances = this.trainingItems.map(item => ({
            item: item,
            distance: testItem.position.distanceTo(item.position)
        }));

        // Sort by distance (ascending)
        distances.sort((a, b) => a.distance - b.distance);

        // Select top k neighbors
        const neighbors = distances.slice(0, k);

        // Animate the process
        this.animateNeighborDiscovery(testItem, neighbors);
    }

    animateNeighborDiscovery(testItem, neighbors) {
        let index = 0;
        const result = document.getElementById('recommendation-result');
        result.className = 'calculating';
        result.textContent = 'Calculating distances and finding neighbors...';

        const revealNeighbor = () => {
            if (index < neighbors.length) {
                const neighbor = neighbors[index];
                
                // Highlight neighbor
                neighbor.item.isNeighbor = true;
                neighbor.item.mesh.material.color.setHex(0xef4444);
                neighbor.item.mesh.material.emissive.setHex(0xef4444);
                neighbor.item.mesh.material.emissiveIntensity = 0.5;

                // Scale up animation
                const originalScale = neighbor.item.mesh.scale.clone();
                neighbor.item.mesh.scale.set(1.5, 1.5, 1.5);
                
                setTimeout(() => {
                    if (neighbor.item.mesh) {
                        neighbor.item.mesh.scale.copy(originalScale);
                    }
                }, 300);

                // Create connection line
                this.createConnectionLine(testItem.position, neighbor.item.position);

                index++;
                setTimeout(revealNeighbor, 500);
            } else {
                result.className = 'fade-in';
                result.textContent = `✅ Found ${neighbors.length} nearest neighbors! Distance range: ${neighbors[0].distance.toFixed(2)} - ${neighbors[neighbors.length-1].distance.toFixed(2)}`;
            }
        };

        revealNeighbor();
    }

    createConnectionLine(start, end) {
        const points = [start, end];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0xa78bfa,
            transparent: true,
            opacity: 0.6,
            linewidth: 2
        });
        const line = new THREE.Line(geometry, material);
        this.scene.add(line);
        this.connectionLines.push(line);
    }

    clearConnections() {
        this.connectionLines.forEach(line => this.scene.remove(line));
        this.connectionLines = [];
    }

    resetItemColors() {
        this.trainingItems.forEach(item => {
            item.isNeighbor = false;
            item.mesh.material.color.setHex(item.color);
            item.mesh.material.emissive.setHex(item.color);
            item.mesh.material.emissiveIntensity = 0.2;
        });
    }

    generateRecommendation() {
        if (this.testItems.length === 0) {
            this.showNotification('Please add a test item first!');
            return;
        }

        const neighbors = this.trainingItems.filter(item => item.isNeighbor);
        
        if (neighbors.length === 0) {
            this.showNotification('Please find k neighbors first!');
            return;
        }

        // Count categories
        const categoryCount = {};
        neighbors.forEach(item => {
            categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
        });

        // Determine majority category
        let majorityCategory = null;
        let maxCount = 0;
        for (const [category, count] of Object.entries(categoryCount)) {
            if (count > maxCount) {
                maxCount = count;
                majorityCategory = category;
            }
        }

        const percentage = ((maxCount / neighbors.length) * 100).toFixed(0);
        const result = document.getElementById('recommendation-result');
        result.className = 'fade-in';
        result.innerHTML = `
            <div>
                🎯 <strong>Recommendation:</strong> Category ${majorityCategory}<br>
                📊 <strong>Confidence:</strong> ${percentage}% (${maxCount}/${neighbors.length} neighbors agree)<br>
                💡 <strong>Reason:</strong> The test item is most similar to Category ${majorityCategory} items based on ${this.kValue} nearest neighbors.
            </div>
        `;

        // Create celebration particles
        this.createCelebrationEffect(this.testItems[this.testItems.length - 1].position);
    }

    createCelebrationEffect(position) {
        const particleCount = 50;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 8, 8);
            const material = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0xa78bfa : 0x10b981
            });
            const particle = new THREE.Mesh(geometry, material);
            particle.position.copy(position);
            
            particle.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            );
            
            this.scene.add(particle);
            particles.push(particle);
        }

        // Animate particles
        let frame = 0;
        const animateParticles = () => {
            frame++;
            particles.forEach(particle => {
                particle.position.add(particle.velocity);
                particle.velocity.y -= 0.02; // Gravity
                particle.material.opacity = 1 - (frame / 100);
            });

            if (frame < 100) {
                requestAnimationFrame(animateParticles);
            } else {
                particles.forEach(particle => this.scene.remove(particle));
            }
        };
        animateParticles();
    }

    resetScene() {
        // Clear test items
        this.testItems.forEach(item => this.scene.remove(item.mesh));
        this.testItems = [];

        // Clear connections
        this.clearConnections();

        // Reset colors
        this.resetItemColors();

        // Reset result
        document.getElementById('recommendation-result').textContent = '';

        // Recreate training items
        const count = parseInt(document.getElementById('items-slider').value);
        this.createTrainingItems(count);

        this.updateStats();
        this.showNotification('Scene reset! Add a new test item to start.');
    }

    animateCameraTo(position) {
        const startPos = this.camera.position.clone();
        const targetPos = new THREE.Vector3(
            position.x + 15,
            position.y + 15,
            position.z + 15
        );
        let progress = 0;

        const animate = () => {
            progress += 0.02;
            if (progress < 1) {
                this.camera.position.lerpVectors(startPos, targetPos, progress);
                this.camera.lookAt(position);
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    showNotification(message) {
        const result = document.getElementById('recommendation-result');
        result.className = 'fade-in';
        result.textContent = message;
    }

    updateStats() {
        document.getElementById('stat-training').textContent = this.trainingItems.length;
        document.getElementById('stat-test').textContent = this.testItems.length;
        document.getElementById('stat-k').textContent = this.kValue;
    }

    setupEventListeners() {
        // K value slider
        const kSlider = document.getElementById('k-slider');
        const kValue = document.getElementById('k-value');
        kSlider.addEventListener('input', (e) => {
            this.kValue = parseInt(e.target.value);
            kValue.textContent = this.kValue;
            this.updateStats();
        });

        // Items slider
        const itemsSlider = document.getElementById('items-slider');
        const itemsValue = document.getElementById('items-value');
        itemsSlider.addEventListener('input', (e) => {
            const count = parseInt(e.target.value);
            itemsValue.textContent = count;
            this.createTrainingItems(count);
            this.updateStats();
        });

        // Buttons
        document.getElementById('add-test-btn').addEventListener('click', () => this.addTestItem());
        document.getElementById('find-neighbors-btn').addEventListener('click', () => this.findKNearest());
        document.getElementById('recommend-btn').addEventListener('click', () => this.generateRecommendation());
        document.getElementById('reset-btn').addEventListener('click', () => this.resetScene());
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Rotate test items slightly
        this.testItems.forEach(item => {
            item.mesh.rotation.y += 0.01;
            if (item.glow) {
                item.glow.scale.set(
                    1 + Math.sin(Date.now() * 0.003) * 0.1,
                    1 + Math.sin(Date.now() * 0.003) * 0.1,
                    1 + Math.sin(Date.now() * 0.003) * 0.1
                );
            }
        });

        // Subtle floating animation for all items
        this.trainingItems.forEach((item, index) => {
            item.mesh.position.y = item.position.y + Math.sin(Date.now() * 0.001 + index) * 0.2;
        });

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        const container = document.getElementById('canvas-container');
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
}

// Initialize the visualization
document.addEventListener('DOMContentLoaded', () => {
    new KNNVisualization();
});
