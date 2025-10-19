// 3D Recommendation System Visualization with Cinematic Effects
class RecommendationSystem3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.users = [];
        this.items = [];
        this.connections = [];
        this.particles = null;
        this.currentPlatform = 'netflix';
        this.currentMode = 'overview';
        this.animationSpeed = 1;
        this.connectionDensity = 0.5;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredObject = null;
        this.cameraTarget = new THREE.Vector3(0, 0, 0);
        this.cameraPosition = new THREE.Vector3(0, 0, 50);
        this.cinematicTime = 0;
        this.transitionProgress = 0;
        this.isTransitioning = false;
        
        this.platformData = {
            netflix: {
                userCount: 50,
                itemCount: 100,
                impact: "2/3 of rented movies",
                engagement: "+35% viewing time",
                sales: "35% revenue impact",
                color: 0xe50914
            },
            amazon: {
                userCount: 75,
                itemCount: 150,
                impact: "35% of all sales",
                engagement: "+40% purchase rate",
                sales: "$120B annually",
                color: 0xff9900
            },
            youtube: {
                userCount: 60,
                itemCount: 200,
                impact: "70% watch time",
                engagement: "+60% session time",
                sales: "2B+ hours daily",
                color: 0xff0000
            },
            google: {
                userCount: 40,
                itemCount: 80,
                impact: "38% more clicks",
                engagement: "+25% read time",
                sales: "90% CTR boost",
                color: 0x4285f4
            },
            imdb: {
                userCount: 35,
                itemCount: 120,
                impact: "50% rating boost",
                engagement: "+30% reviews",
                sales: "25% more views",
                color: 0xf5c518
            }
        };
        
        this.init();
        this.startMovieTitles();
    }
    
    startMovieTitles() {
        // Hide the movie titles after the sequence completes
        setTimeout(() => {
            const movieTitles = document.getElementById('movieTitles');
            movieTitles.classList.add('hidden');
            this.showConceptIntro();
        }, 9000); // Total duration of title sequence
    }
    
    showConceptIntro() {
        setTimeout(() => {
            const overlay = document.getElementById('conceptOverlay');
            overlay.style.display = 'block';
            setTimeout(() => overlay.style.display = 'none', 4000);
        }, 1000); // Show after titles fade out
    }
    
    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();
        this.setupControls();
        this.generateData();
        this.animate();
        this.hideLoading();
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.Fog(0x0a0a0a, 30, 150);
        
        // Add particle background
        this.createParticleBackground();
    }
    
    createParticleBackground() {
        const particleCount = 1000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 200;
            positions[i + 1] = (Math.random() - 0.5) * 200;
            positions[i + 2] = (Math.random() - 0.5) * 200;
            
            const color = new THREE.Color().setHSL(Math.random() * 0.2 + 0.5, 0.7, 0.6);
            colors[i] = color.r;
            colors[i + 1] = color.g;
            colors[i + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 50);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('threejs-canvas'),
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    
    setupLights() {
        // Enhanced ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);
        
        // Main directional light with cinematic angle
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
        directionalLight.position.set(30, 40, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 4096;
        directionalLight.shadow.mapSize.height = 4096;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 200;
        this.scene.add(directionalLight);
        
        // Dramatic colored point lights
        const lights = [
            { color: 0xff6b6b, position: [-40, 30, 30], intensity: 1.5 },
            { color: 0x48dbfb, position: [40, -30, 30], intensity: 1.5 },
            { color: 0xfeca57, position: [0, 40, -30], intensity: 1.2 },
            { color: 0xff9ff3, position: [-30, -20, 40], intensity: 1.0 },
            { color: 0x54a0ff, position: [30, 20, -40], intensity: 1.0 }
        ];
        
        lights.forEach(lightData => {
            const light = new THREE.PointLight(lightData.color, lightData.intensity, 120);
            light.position.set(...lightData.position);
            this.scene.add(light);
            
            // Add light helper spheres for cinematic effect
            const lightGeometry = new THREE.SphereGeometry(0.5, 8, 8);
            const lightMaterial = new THREE.MeshBasicMaterial({
                color: lightData.color,
                transparent: true,
                opacity: 0.3
            });
            const lightSphere = new THREE.Mesh(lightGeometry, lightMaterial);
            lightSphere.position.copy(light.position);
            this.scene.add(lightSphere);
        });
        
        // Rim lighting
        const rimLight = new THREE.DirectionalLight(0x48dbfb, 0.8);
        rimLight.position.set(-50, 0, -50);
        this.scene.add(rimLight);
    }
    
    setupControls() {
        // Mouse move for interaction
        window.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            this.handleMouseMove(event);
        });
        
        // Platform buttons
        document.querySelectorAll('.platform-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.platform-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.switchPlatform(e.target.dataset.platform);
            });
        });
        
        // Controls
        document.getElementById('connectionDensity').addEventListener('input', (e) => {
            this.connectionDensity = parseFloat(e.target.value);
            this.updateConnections();
        });
        
        document.getElementById('animationSpeed').addEventListener('input', (e) => {
            this.animationSpeed = parseFloat(e.target.value);
        });
        
        // Visualization mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.switchVisualizationMode(e.target.dataset.mode);
            });
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    generateData() {
        this.clearScene();
        const platform = this.platformData[this.currentPlatform];
        
        // Cinematic transition effect
        this.startTransition();
        
        // Generate users with enhanced materials
        for (let i = 0; i < platform.userCount; i++) {
            const geometry = new THREE.SphereGeometry(0.5 + Math.random() * 0.3, 20, 20);
            const material = new THREE.MeshPhongMaterial({
                color: 0xff6b6b,
                transparent: true,
                opacity: 0.9,
                emissive: 0x330000,
                shininess: 150,
                specular: 0xffffff
            });
            
            const sphere = new THREE.Mesh(geometry, material);
            
            // Cinematic positioning based on mode
            this.positionObjectCinematically(sphere, 'user', i, platform.userCount);
            
            sphere.userData = {
                type: 'user',
                id: i,
                connections: [],
                platform: this.currentPlatform,
                originalPosition: sphere.position.clone(),
                targetPosition: sphere.position.clone()
            };
            
            this.scene.add(sphere);
            this.users.push(sphere);
        }
        
        // Generate items with enhanced visuals
        for (let i = 0; i < platform.itemCount; i++) {
            const geometry = new THREE.SphereGeometry(0.3 + Math.random() * 0.2, 16, 16);
            const material = new THREE.MeshPhongMaterial({
                color: 0x48dbfb,
                transparent: true,
                opacity: 0.8,
                emissive: 0x002233,
                shininess: 150,
                specular: 0xffffff
            });
            
            const sphere = new THREE.Mesh(geometry, material);
            
            // Cinematic positioning
            this.positionObjectCinematically(sphere, 'item', i, platform.itemCount);
            
            sphere.userData = {
                type: 'item',
                id: i,
                connections: [],
                platform: this.currentPlatform,
                category: this.getItemCategory(),
                originalPosition: sphere.position.clone(),
                targetPosition: sphere.position.clone()
            };
            
            this.scene.add(sphere);
            this.items.push(sphere);
        }
        
        this.generateConnections();
        this.updateStats();
    }
    
    positionObjectCinematically(object, type, index, total) {
        if (this.currentMode === 'interests') {
            // Cluster users by interests
            const angle = (index / total) * Math.PI * 2;
            const radius = type === 'user' ? 30 : 50;
            object.position.set(
                Math.cos(angle) * radius + (Math.random() - 0.5) * 10,
                Math.sin(angle * 0.5) * 20,
                Math.sin(angle) * radius + (Math.random() - 0.5) * 10
            );
        } else if (this.currentMode === 'delivery') {
            // Show delivery pipeline
            if (type === 'user') {
                object.position.set(-40 + Math.random() * 20, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
            } else {
                object.position.set(40 + Math.random() * 20, (Math.random() - 0.5) * 30, (Math.random() - 0.5) * 30);
            }
        } else if (this.currentMode === 'engagement') {
            // Show engagement clusters
            const clusterCount = 5;
            const cluster = index % clusterCount;
            const clusterAngle = (cluster / clusterCount) * Math.PI * 2;
            const clusterRadius = 15;
            const centerX = Math.cos(clusterAngle) * 25;
            const centerZ = Math.sin(clusterAngle) * 25;
            
            object.position.set(
                centerX + (Math.random() - 0.5) * clusterRadius,
                (Math.random() - 0.5) * 20,
                centerZ + (Math.random() - 0.5) * clusterRadius
            );
        } else {
            // Overview mode - original positioning
            object.position.set(
                (Math.random() - 0.5) * (type === 'user' ? 60 : 80),
                (Math.random() - 0.5) * (type === 'user' ? 40 : 50),
                (Math.random() - 0.5) * (type === 'user' ? 40 : 50)
            );
        }
    }
    
    switchVisualizationMode(mode) {
        this.currentMode = mode;
        this.startTransition();
        
        // Update concept overlay
        const concepts = {
            overview: {
                title: "Recommendation Systems Overview",
                description: "See how users connect to items across different platforms, creating personalized experiences."
            },
            interests: {
                title: "Finding User Interests",
                description: "Systems analyze user behavior to predict interests and preferences, clustering similar users together."
            },
            delivery: {
                title: "Delivering Right Items to Right Users",
                description: "Recommendation engines match user preferences with relevant items, creating targeted suggestions."
            },
            engagement: {
                title: "Improving User Engagement",
                description: "By showing relevant content, platforms increase user engagement and satisfaction significantly."
            }
        };
        
        const concept = concepts[mode];
        document.getElementById('conceptTitle').textContent = concept.title;
        document.getElementById('conceptDescription').textContent = concept.description;
        
        // Reposition objects for the new mode
        this.users.forEach((user, index) => {
            this.positionObjectCinematically(user, 'user', index, this.users.length);
            user.userData.targetPosition = user.position.clone();
        });
        
        this.items.forEach((item, index) => {
            this.positionObjectCinematically(item, 'item', index, this.items.length);
            item.userData.targetPosition = item.position.clone();
        });
        
        this.updateConnections();
    }
    
    startTransition() {
        this.isTransitioning = true;
        this.transitionProgress = 0;
        
        setTimeout(() => {
            this.isTransitioning = false;
        }, 2000);
    }
    
    getItemCategory() {
        const categories = {
            netflix: ['Movie', 'Series', 'Documentary', 'Comedy'],
            amazon: ['Electronics', 'Books', 'Clothing', 'Home'],
            youtube: ['Music', 'Gaming', 'Education', 'Entertainment'],
            google: ['Tech News', 'Sports', 'Politics', 'Science'],
            imdb: ['Action', 'Drama', 'Comedy', 'Thriller']
        };
        
        const platformCategories = categories[this.currentPlatform];
        return platformCategories[Math.floor(Math.random() * platformCategories.length)];
    }
    
    generateConnections() {
        this.connections = [];
        
        this.users.forEach(user => {
            const connectionCount = Math.floor(this.connectionDensity * 10 + Math.random() * 5);
            
            for (let i = 0; i < connectionCount; i++) {
                const item = this.items[Math.floor(Math.random() * this.items.length)];
                
                if (!user.userData.connections.includes(item.userData.id)) {
                    this.createConnection(user, item);
                    user.userData.connections.push(item.userData.id);
                }
            }
        });
    }
    
    createConnection(user, item) {
        const points = [user.position, item.position];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        
        // Enhanced connection material with glow effect
        const material = new THREE.LineBasicMaterial({
            color: 0xfeca57,
            transparent: true,
            opacity: 0.4,
            linewidth: 3
        });
        
        const line = new THREE.Line(geometry, material);
        line.userData = {
            type: 'connection',
            user: user,
            item: item,
            strength: Math.random(),
            originalOpacity: 0.4
        };
        
        // Add connection particles for enhanced effect
        this.addConnectionParticles(user.position, item.position, line);
        
        this.scene.add(line);
        this.connections.push(line);
    }
    
    addConnectionParticles(start, end, line) {
        const particleCount = 10;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const t = i / (particleCount - 1);
            positions[i * 3] = start.x + (end.x - start.x) * t;
            positions[i * 3 + 1] = start.y + (end.y - start.y) * t;
            positions[i * 3 + 2] = start.z + (end.z - start.z) * t;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xfeca57,
            size: 0.3,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = { type: 'connectionParticles', parentLine: line };
        this.scene.add(particles);
    }
    
    updateConnections() {
        // Remove existing connections
        this.connections.forEach(connection => {
            this.scene.remove(connection);
        });
        
        // Generate new connections with updated density
        this.generateConnections();
    }
    
    switchPlatform(platform) {
        this.currentPlatform = platform;
        this.startTransition();
        
        // Cinematic platform transition
        setTimeout(() => {
            this.generateData();
            
            // Update scene atmosphere based on platform
            const platformColor = this.platformData[platform].color;
            this.scene.background = new THREE.Color(platformColor).multiplyScalar(0.05);
            this.scene.fog.color = new THREE.Color(platformColor).multiplyScalar(0.1);
            
            // Update particle colors
            if (this.particles) {
                const colors = this.particles.geometry.attributes.color.array;
                const baseColor = new THREE.Color(platformColor);
                
                for (let i = 0; i < colors.length; i += 3) {
                    const variation = 0.3;
                    colors[i] = baseColor.r + (Math.random() - 0.5) * variation;
                    colors[i + 1] = baseColor.g + (Math.random() - 0.5) * variation;
                    colors[i + 2] = baseColor.b + (Math.random() - 0.5) * variation;
                }
                
                this.particles.geometry.attributes.color.needsUpdate = true;
            }
        }, 500);
    }
    
    updateStats() {
        const platform = this.platformData[this.currentPlatform];
        document.getElementById('impactStat').textContent = platform.impact;
        document.getElementById('engagementStat').textContent = platform.engagement;
        document.getElementById('salesStat').textContent = platform.sales;
        document.getElementById('usersStat').textContent = platform.userCount;
        document.getElementById('itemsStat').textContent = platform.itemCount;
    }
    
    clearScene() {
        // Remove users
        this.users.forEach(user => this.scene.remove(user));
        this.users = [];
        
        // Remove items
        this.items.forEach(item => this.scene.remove(item));
        this.items = [];
        
        // Remove connections
        this.connections.forEach(connection => this.scene.remove(connection));
        this.connections = [];
    }
    
    handleMouseMove(event) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        const allObjects = [...this.users, ...this.items];
        const intersects = this.raycaster.intersectObjects(allObjects);
        
        // Reset previous hover
        if (this.hoveredObject) {
            this.hoveredObject.material.emissive.setHex(
                this.hoveredObject.userData.type === 'user' ? 0x220000 : 0x001122
            );
            this.hoveredObject.scale.setScalar(1);
        }
        
        if (intersects.length > 0) {
            this.hoveredObject = intersects[0].object;
            this.hoveredObject.material.emissive.setHex(0x444444);
            this.hoveredObject.scale.setScalar(1.5);
            
            this.showTooltip(event, this.hoveredObject);
        } else {
            this.hoveredObject = null;
            this.hideTooltip();
        }
    }
    
    showTooltip(event, object) {
        const tooltip = document.getElementById('tooltip');
        const userData = object.userData;
        
        let content = '';
        if (userData.type === 'user') {
            content = `User ${userData.id}<br>Platform: ${userData.platform}<br>Connections: ${userData.connections.length}`;
        } else {
            content = `Item ${userData.id}<br>Category: ${userData.category}<br>Platform: ${userData.platform}`;
        }
        
        tooltip.innerHTML = content;
        tooltip.style.left = event.clientX + 10 + 'px';
        tooltip.style.top = event.clientY + 10 + 'px';
        tooltip.style.display = 'block';
    }
    
    hideTooltip() {
        document.getElementById('tooltip').style.display = 'none';
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.cinematicTime = Date.now() * 0.001 * this.animationSpeed;
        
        // Cinematic camera movement
        this.updateCinematicCamera();
        
        // Animate particles background
        if (this.particles) {
            this.particles.rotation.y += 0.001 * this.animationSpeed;
            this.particles.rotation.x += 0.0005 * this.animationSpeed;
        }
        
        // Enhanced user animations
        this.users.forEach((user, index) => {
            // Floating motion with individual characteristics
            const floatSpeed = 0.5 + index * 0.1;
            const floatAmplitude = 0.5 + Math.sin(index) * 0.3;
            
            user.position.y += Math.sin(this.cinematicTime * floatSpeed + index * 0.5) * floatAmplitude * 0.02;
            user.rotation.y += (0.01 + index * 0.001) * this.animationSpeed;
            
            // Breathing effect
            const scale = 1 + Math.sin(this.cinematicTime * 2 + index) * 0.05;
            user.scale.setScalar(scale);
            
            // Transition animation
            if (this.isTransitioning && user.userData.targetPosition) {
                user.position.lerp(user.userData.targetPosition, 0.02);
            }
        });
        
        // Enhanced item animations
        this.items.forEach((item, index) => {
            // Complex rotation patterns
            item.rotation.x += (0.005 + index * 0.001) * this.animationSpeed;
            item.rotation.z += (0.008 + index * 0.002) * this.animationSpeed;
            
            // Orbital motion
            const orbitRadius = 0.5;
            const orbitSpeed = this.cinematicTime * (0.3 + index * 0.1);
            item.position.x += Math.sin(orbitSpeed) * orbitRadius * 0.01;
            item.position.z += Math.cos(orbitSpeed) * orbitRadius * 0.01;
            
            // Pulsing glow effect
            const glow = 0.1 + Math.sin(this.cinematicTime * 3 + index * 0.7) * 0.05;
            item.material.emissiveIntensity = glow;
            
            // Transition animation
            if (this.isTransitioning && item.userData.targetPosition) {
                item.position.lerp(item.userData.targetPosition, 0.02);
            }
        });
        
        // Enhanced connection animations
        this.connections.forEach((connection, index) => {
            // Dynamic opacity based on mode and activity
            let targetOpacity = connection.userData.originalOpacity * this.connectionDensity;
            
            if (this.currentMode === 'engagement') {
                targetOpacity *= 1.5; // Stronger connections in engagement mode
            }
            
            // Pulsing effect
            const pulse = 0.5 + 0.5 * Math.sin(this.cinematicTime * 2 + index * 0.1);
            connection.material.opacity = targetOpacity * pulse;
            
            // Data flow animation
            if (connection.userData.strength > 0.7) {
                connection.material.color.setHSL(0.15, 1, 0.5 + 0.3 * pulse);
            }
        });
        
        // Update transition progress
        if (this.isTransitioning) {
            this.transitionProgress += 0.01;
            if (this.transitionProgress >= 1) {
                this.isTransitioning = false;
                this.transitionProgress = 0;
            }
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    updateCinematicCamera() {
        // Dynamic camera movement based on mode
        let targetPosition = new THREE.Vector3();
        let targetLookAt = new THREE.Vector3(0, 0, 0);
        
        switch (this.currentMode) {
            case 'interests':
                // Closer, more intimate view for user interests
                targetPosition.set(
                    Math.cos(this.cinematicTime * 0.1) * 40,
                    20 + Math.sin(this.cinematicTime * 0.15) * 10,
                    Math.sin(this.cinematicTime * 0.1) * 40
                );
                break;
                
            case 'delivery':
                // Side view showing the delivery pipeline
                targetPosition.set(
                    60 + Math.sin(this.cinematicTime * 0.05) * 20,
                    10 + Math.cos(this.cinematicTime * 0.08) * 15,
                    Math.sin(this.cinematicTime * 0.03) * 30
                );
                targetLookAt.set(0, 0, 0);
                break;
                
            case 'engagement':
                // Higher angle for cluster overview
                targetPosition.set(
                    Math.cos(this.cinematicTime * 0.08) * 50,
                    40 + Math.sin(this.cinematicTime * 0.12) * 20,
                    Math.sin(this.cinematicTime * 0.08) * 50
                );
                break;
                
            default: // overview
                // Classic orbiting camera
                targetPosition.set(
                    Math.cos(this.cinematicTime * 0.1) * 60,
                    30 + Math.sin(this.cinematicTime * 0.07) * 20,
                    Math.sin(this.cinematicTime * 0.1) * 60
                );
        }
        
        // Smooth camera interpolation
        this.camera.position.lerp(targetPosition, 0.02);
        this.camera.lookAt(targetLookAt);
        
        // Add subtle camera shake for drama during transitions
        if (this.isTransitioning) {
            const shake = 0.5;
            this.camera.position.x += (Math.random() - 0.5) * shake;
            this.camera.position.y += (Math.random() - 0.5) * shake;
            this.camera.position.z += (Math.random() - 0.5) * shake;
        }
    }
    
    hideLoading() {
        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
        }, 1000); // Hide loading faster since we have movie titles
    }
}

// Global function to close concept overlay
function closeConceptOverlay() {
    document.getElementById('conceptOverlay').style.display = 'none';
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RecommendationSystem3D();
});