// Collaborative Filtering Interactive 3D Demo
class CollaborativeFilteringDemo {
    constructor() {
        this.mode = 'user-user';
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.users = [];
        this.items = [];
        this.connections = [];
        this.similarityLine = null;
        this.recommendationLine = null;
        this.animationId = null;
        this.currentStep = 0;
        
        this.init();
        this.setupEventListeners();
        this.createUserUserScene();
        this.animate();
    }

    init() {
        const container = document.getElementById('canvas-container');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 30, 100);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(25, 15, 25);

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 15;
        this.controls.maxDistance = 50;
        this.controls.maxPolarAngle = Math.PI / 1.8;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xa78bfa, 1);
        directionalLight1.position.set(10, 20, 10);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0x10b981, 0.5);
        directionalLight2.position.set(-10, 10, -10);
        this.scene.add(directionalLight2);

        const pointLight = new THREE.PointLight(0xffffff, 1, 50);
        pointLight.position.set(0, 15, 0);
        this.scene.add(pointLight);

        // Grid
        const gridHelper = new THREE.GridHelper(40, 20, 0x667eea, 0x444466);
        gridHelper.position.y = -5;
        this.scene.add(gridHelper);

        // Particles
        this.createParticleBackground();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createParticleBackground() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 800;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 80;
            positions[i + 1] = (Math.random() - 0.5) * 80;
            positions[i + 2] = (Math.random() - 0.5) * 80;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xa78bfa,
            size: 0.2,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(particles);
    }

    createUserUserScene() {
        this.clearScene();
        
        // Create Users in 3D space
        const userPositions = [
            { x: -12, y: 0, z: 0, target: false, color: 0x3b82f6 },
            { x: 0, y: 0, z: 0, target: true, color: 0xf59e0b },
            { x: 12, y: 0, z: 0, target: false, color: 0x3b82f6 }
        ];

        userPositions.forEach((pos, index) => {
            const user = this.createUser(pos.x, pos.y, pos.z, pos.color, pos.target);
            this.users.push({ mesh: user, position: pos, index: index });
        });

        // Create Items in 3D space (above users)
        const itemPositions = [
            { x: -12, y: 8, z: -5, color: 0x10b981 },
            { x: -4, y: 8, z: -5, color: 0x10b981 },
            { x: 4, y: 8, z: -5, color: 0x10b981 },
            { x: 12, y: 8, z: -5, color: 0xef4444 }
        ];

        itemPositions.forEach((pos, index) => {
            const item = this.createItem(pos.x, pos.y, pos.z, pos.color);
            this.items.push({ mesh: item, position: pos, index: index });
        });

        // Create initial connections (purchases)
        const userItemLinks = [
            { user: 0, item: 0 },
            { user: 0, item: 1 },
            { user: 1, item: 0 },
            { user: 1, item: 1 },
            { user: 1, item: 2 },
            { user: 2, item: 1 },
            { user: 2, item: 2 },
            { user: 2, item: 3 }
        ];

        userItemLinks.forEach(link => {
            const line = this.createConnection(
                this.users[link.user].position,
                this.items[link.item].position,
                0x10b981,
                1
            );
            this.connections.push(line);
        });

        this.updateStepIndicator('👥 User-User Mode: Users shown in blue, items in green. Target user in orange.');
    }

    createItemItemScene() {
        this.clearScene();
        
        // Create Homer (target user)
        const homer = this.createUser(-12, 0, 0, 0xf59e0b, true);
        homer.scale.set(1.3, 1.3, 1.3);
        this.users.push({ mesh: homer, position: { x: -12, y: 0, z: 0 }, index: 0 });

        // Create items
        const itemPositions = [
            { x: 4, y: 6, z: -5, color: 0xef4444, name: 'Duff Can' },
            { x: 12, y: 0, z: 0, color: 0x10b981, name: 'Duff Shirt' }
        ];

        itemPositions.forEach((pos, index) => {
            const item = this.createItem(pos.x, pos.y, pos.z, pos.color);
            this.items.push({ mesh: item, position: pos, index: index, name: pos.name });
        });

        // Create connection from Homer to Duff Can
        const line = this.createConnection(
            { x: -12, y: 0, z: 0 },
            this.items[0].position,
            0x10b981,
            2
        );
        this.connections.push(line);

        this.updateStepIndicator('📦 Item-Item Mode: Homer (orange) bought Duff Can (red). Duff Shirt is similar.');
    }

    createUser(x, y, z, color, isTarget = false) {
        const geometry = new THREE.SphereGeometry(isTarget ? 1.2 : 1, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            shininess: 100
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);

        // Add glow
        const glowGeometry = new THREE.SphereGeometry(isTarget ? 1.5 : 1.3, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        mesh.add(glow);

        // Add label
        this.addLabel(mesh, '👤', 2);

        this.scene.add(mesh);
        return mesh;
    }

    createItem(x, y, z, color) {
        const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            shininess: 100
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);

        // Add glow
        const edges = new THREE.EdgesGeometry(geometry);
        const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
        const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
        mesh.add(edgeMesh);

        // Add label
        this.addLabel(mesh, '📦', 2);

        this.scene.add(mesh);
        return mesh;
    }

    addLabel(mesh, text, offset) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 128;
        canvas.height = 128;
        context.font = 'Bold 80px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 64, 64);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.y = offset;
        sprite.scale.set(2, 2, 1);
        mesh.add(sprite);
    }

    createConnection(start, end, color, width = 1) {
        const points = [
            new THREE.Vector3(start.x, start.y, start.z),
            new THREE.Vector3(end.x, end.y, end.z)
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: color,
            linewidth: width,
            transparent: true,
            opacity: 0.6
        });
        const line = new THREE.Line(geometry, material);
        line.userData.width = width;
        line.userData.baseOpacity = 0.6;
        this.scene.add(line);
        return line;
    }

    createThickLine(start, end, color, radius = 0.1) {
        // Create a cylinder connecting two points
        const direction = new THREE.Vector3().subVectors(
            new THREE.Vector3(end.x, end.y, end.z),
            new THREE.Vector3(start.x, start.y, start.z)
        );
        const length = direction.length();
        
        const geometry = new THREE.CylinderGeometry(radius, radius, length, 16);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.8
        });
        
        const cylinder = new THREE.Mesh(geometry, material);
        
        // Position and orient the cylinder
        const midpoint = new THREE.Vector3().addVectors(
            new THREE.Vector3(start.x, start.y, start.z),
            new THREE.Vector3(end.x, end.y, end.z)
        ).multiplyScalar(0.5);
        
        cylinder.position.copy(midpoint);
        cylinder.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        cylinder.userData.isPulsing = true;
        cylinder.userData.baseRadius = radius;
        cylinder.userData.color = color;
        
        this.scene.add(cylinder);
        return cylinder;
    }

    createAnimatedArrow(start, end, color) {
        // Create arrow shape
        const direction = new THREE.Vector3().subVectors(
            new THREE.Vector3(end.x, end.y, end.z),
            new THREE.Vector3(start.x, start.y, start.z)
        );
        const length = direction.length();
        
        // Arrow body (cone)
        const arrowGeometry = new THREE.ConeGeometry(0.3, 1, 8);
        const arrowMaterial = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.6
        });
        const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
        
        // Position at end point
        arrow.position.set(end.x, end.y, end.z);
        arrow.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        arrow.userData.isArrow = true;
        arrow.userData.startPos = new THREE.Vector3(start.x, start.y, start.z);
        arrow.userData.endPos = new THREE.Vector3(end.x, end.y, end.z);
        arrow.userData.direction = direction.clone().normalize();
        arrow.userData.animProgress = 0;
        
        this.scene.add(arrow);
        return arrow;
    }

    createTextLabel(text, position, color = 0xffffff) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = 'Bold 60px Arial';
        context.fillStyle = '#' + color.toString(16).padStart(6, '0');
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 256, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(position);
        sprite.scale.set(4, 1, 1);
        
        sprite.userData.isLabel = true;
        sprite.userData.fadeIn = true;
        sprite.material.opacity = 0;
        
        this.scene.add(sprite);
        return sprite;
    }

    clearScene() {
        this.users.forEach(user => this.scene.remove(user.mesh));
        this.items.forEach(item => this.scene.remove(item.mesh));
        this.connections.forEach(conn => this.scene.remove(conn));
        if (this.similarityLine) this.scene.remove(this.similarityLine);
        if (this.recommendationLine) this.scene.remove(this.recommendationLine);
        
        // Clear any labels and arrows
        const toRemove = [];
        this.scene.children.forEach(child => {
            if (child.userData.isLabel || child.userData.isArrow) {
                toRemove.push(child);
            }
        });
        toRemove.forEach(obj => this.scene.remove(obj));
        
        this.users = [];
        this.items = [];
        this.connections = [];
        this.similarityLine = null;
        this.recommendationLine = null;
        this.currentStep = 0;
    }

    findSimilar() {
        if (this.currentStep >= 1) return;
        
        const result = document.getElementById('recommendation-result');
        result.className = 'calculating';
        
        if (this.mode === 'user-user') {
            result.textContent = 'Analyzing user purchase patterns...';
            this.updateStepIndicator('🔍 Step 1: Comparing user behaviors...');
            
            // Highlight items that both users bought
            setTimeout(() => {
                // Flash the common items
                [0, 1, 2].forEach((itemIdx, i) => {
                    setTimeout(() => {
                        this.items[itemIdx].mesh.material.emissiveIntensity = 1.0;
                        setTimeout(() => {
                            this.items[itemIdx].mesh.material.emissiveIntensity = 0.3;
                        }, 300);
                    }, i * 400);
                });
            }, 500);
            
            setTimeout(() => {
                // Create thick pulsing similarity line between users
                this.similarityLine = this.createThickLine(
                    this.users[1].position,
                    this.users[2].position,
                    0xa78bfa,
                    0.15
                );
                
                // Add "SIMILAR" label
                const midpoint = new THREE.Vector3(
                    (this.users[1].position.x + this.users[2].position.x) / 2,
                    (this.users[1].position.y + this.users[2].position.y) / 2 + 2,
                    (this.users[1].position.z + this.users[2].position.z) / 2
                );
                this.createTextLabel('SIMILAR USERS', midpoint, 0xa78bfa);
                
                // Highlight similar users with glow effect
                this.users[1].mesh.material.emissiveIntensity = 0.8;
                this.users[2].mesh.material.emissiveIntensity = 0.8;
                
                // Scale up effect
                this.users[1].mesh.scale.set(1.2, 1.2, 1.2);
                this.users[2].mesh.scale.set(1.2, 1.2, 1.2);
                setTimeout(() => {
                    this.users[1].mesh.scale.set(1, 1, 1);
                    this.users[2].mesh.scale.set(1, 1, 1);
                }, 600);
                
                this.currentStep = 1;
                result.className = 'fade-in';
                result.innerHTML = '<div>✅ <strong>Similar Users Found!</strong><br>Both users bought items 1, 2, and 3 → Similar preferences!</div>';
                this.updateStepIndicator('✨ Users 2 & 3 have similar purchase history! (Purple line shows similarity)');
            }, 2000);
        } else {
            result.textContent = 'Analyzing item similarities...';
            this.updateStepIndicator('🔍 Step 1: Finding similar products...');
            
            setTimeout(() => {
                // Create thick pulsing similarity line between items
                this.similarityLine = this.createThickLine(
                    this.items[0].position,
                    this.items[1].position,
                    0x10b981,
                    0.15
                );
                
                // Add "SIMILAR" label
                const midpoint = new THREE.Vector3(
                    (this.items[0].position.x + this.items[1].position.x) / 2,
                    (this.items[0].position.y + this.items[1].position.y) / 2 + 2,
                    (this.items[0].position.z + this.items[1].position.z) / 2
                );
                this.createTextLabel('SIMILAR ITEMS', midpoint, 0x10b981);
                
                // Highlight similar items
                this.items[0].mesh.material.emissiveIntensity = 0.8;
                this.items[1].mesh.material.emissiveIntensity = 0.8;
                
                // Scale up effect
                this.items[0].mesh.scale.set(1.3, 1.3, 1.3);
                this.items[1].mesh.scale.set(1.3, 1.3, 1.3);
                setTimeout(() => {
                    this.items[0].mesh.scale.set(1, 1, 1);
                    this.items[1].mesh.scale.set(1, 1, 1);
                }, 600);
                
                this.currentStep = 1;
                result.className = 'fade-in';
                result.innerHTML = '<div>✅ <strong>Similar Items Found!</strong><br>Both are Duff branded products → Similar items!</div>';
                this.updateStepIndicator('✨ Duff Can & Duff Shirt are similar! (Green line shows similarity)');
            }, 1500);
        }
    }

    generateRecommendation() {
        if (this.currentStep < 1) {
            const result = document.getElementById('recommendation-result');
            result.className = 'fade-in';
            result.textContent = '⚠️ Please click "Find Similar" first!';
            return;
        }
        if (this.currentStep >= 2) return;
        
        const result = document.getElementById('recommendation-result');
        result.className = 'calculating';
        
        if (this.mode === 'user-user') {
            result.textContent = 'Building recommendation path...';
            this.updateStepIndicator('✨ Step 2: What did similar user buy?');
            
            // First highlight what the similar user bought
            setTimeout(() => {
                this.items[3].mesh.material.emissiveIntensity = 1.0;
                this.items[3].mesh.scale.set(1.3, 1.3, 1.3);
                
                setTimeout(() => {
                    this.items[3].mesh.scale.set(1, 1, 1);
                }, 500);
            }, 500);
            
            setTimeout(() => {
                // Create thick animated recommendation line
                this.recommendationLine = this.createThickLine(
                    this.items[3].position,
                    this.users[1].position,
                    0xef4444,
                    0.2
                );
                
                // Add animated arrow
                this.createAnimatedArrow(
                    this.items[3].position,
                    this.users[1].position,
                    0xef4444
                );
                
                // Add "RECOMMEND" label
                const midpoint = new THREE.Vector3(
                    (this.items[3].position.x + this.users[1].position.x) / 2,
                    (this.items[3].position.y + this.users[1].position.y) / 2 + 2,
                    (this.items[3].position.z + this.users[1].position.z) / 2
                );
                this.createTextLabel('RECOMMEND', midpoint, 0xef4444);
                
                // Highlight target user
                this.users[1].mesh.material.emissiveIntensity = 1.0;
                
                // Create particle burst effect
                this.createParticleBurst(this.users[1].position, 0xef4444);
                
                this.currentStep = 2;
                result.className = 'fade-in';
                result.innerHTML = `
                    <div>
                        🎯 <strong>Recommendation Complete!</strong><br>
                        <strong>Logic:</strong> User 3 (similar) bought Item 4<br>
                        <strong>→ Recommend Item 4 to User 2!</strong>
                    </div>
                `;
                this.updateStepIndicator('🎉 Recommend Item 4! Similar users like similar things!');
            }, 1500);
        } else {
            result.textContent = 'Building recommendation path...';
            this.updateStepIndicator('✨ Step 2: Recommending similar item...');
            
            setTimeout(() => {
                // Create thick animated recommendation line
                this.recommendationLine = this.createThickLine(
                    this.items[1].position,
                    this.users[0].position,
                    0xef4444,
                    0.2
                );
                
                // Add animated arrow
                this.createAnimatedArrow(
                    this.items[1].position,
                    this.users[0].position,
                    0xef4444
                );
                
                // Add "RECOMMEND" label
                const midpoint = new THREE.Vector3(
                    (this.items[1].position.x + this.users[0].position.x) / 2,
                    (this.items[1].position.y + this.users[0].position.y) / 2 + 2,
                    (this.items[1].position.z + this.users[0].position.z) / 2
                );
                this.createTextLabel('RECOMMEND', midpoint, 0xef4444);
                
                // Highlight
                this.items[1].mesh.material.emissiveIntensity = 1.0;
                this.users[0].mesh.material.emissiveIntensity = 1.0;
                
                // Create particle burst
                this.createParticleBurst(this.users[0].position, 0xef4444);
                
                this.currentStep = 2;
                result.className = 'fade-in';
                result.innerHTML = `
                    <div>
                        🎯 <strong>Recommendation Complete!</strong><br>
                        <strong>Logic:</strong> Homer bought Duff Can<br>
                        Duff Shirt is similar<br>
                        <strong>→ Recommend Duff Shirt to Homer!</strong>
                    </div>
                `;
                this.updateStepIndicator('🎉 Recommend Duff Shirt! If you like one Duff product, try another!');
            }, 1500);
        }
    }

    createParticleBurst(position, color) {
        const particleCount = 30;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 8, 8);
            const material = new THREE.MeshBasicMaterial({ color: color });
            const particle = new THREE.Mesh(geometry, material);
            
            particle.position.copy(position);
            particle.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            );
            particle.userData.lifetime = 0;
            particle.userData.maxLifetime = 60;
            
            this.scene.add(particle);
            particles.push(particle);
        }
        
        // Animate particles
        const animateParticles = () => {
            let allDead = true;
            particles.forEach(particle => {
                if (particle.userData.lifetime < particle.userData.maxLifetime) {
                    allDead = false;
                    particle.position.add(particle.userData.velocity);
                    particle.userData.velocity.multiplyScalar(0.95);
                    particle.material.opacity = 1 - (particle.userData.lifetime / particle.userData.maxLifetime);
                    particle.material.transparent = true;
                    particle.userData.lifetime++;
                }
            });
            
            if (!allDead) {
                requestAnimationFrame(animateParticles);
            } else {
                particles.forEach(p => this.scene.remove(p));
            }
        };
        animateParticles();
    }

    playAnimation() {
        this.reset();
        
        setTimeout(() => {
            this.findSimilar();
            setTimeout(() => {
                this.generateRecommendation();
            }, 2500);
        }, 500);
    }

    reset() {
        if (this.mode === 'user-user') {
            this.createUserUserScene();
        } else {
            this.createItemItemScene();
        }
        
        this.currentStep = 0;
        document.getElementById('recommendation-result').textContent = '';
    }

    switchMode(newMode) {
        this.mode = newMode;
        this.reset();
        
        const indicator = document.getElementById('mode-indicator');
        if (newMode === 'user-user') {
            indicator.textContent = '👥 User-User Mode';
            this.createUserUserScene();
        } else {
            indicator.textContent = '📦 Item-Item Mode';
            this.createItemItemScene();
        }
    }

    updateStepIndicator(text) {
        document.getElementById('step-indicator').textContent = text;
    }

    setupEventListeners() {
        // Mode selection
        document.querySelectorAll('.mode-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-button').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.switchMode(e.currentTarget.dataset.mode);
            });
        });

        // Action buttons
        document.getElementById('find-similar-btn').addEventListener('click', () => this.findSimilar());
        document.getElementById('recommend-btn').addEventListener('click', () => this.generateRecommendation());
        document.getElementById('animate-btn').addEventListener('click', () => this.playAnimation());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Rotate items
        this.items.forEach(item => {
            item.mesh.rotation.y += 0.01;
        });

        // Floating animation
        this.users.forEach((user, index) => {
            user.mesh.position.y = user.position.y + Math.sin(time + index) * 0.3;
        });
        
        this.items.forEach((item, index) => {
            item.mesh.position.y = item.position.y + Math.sin(time + index * 0.5) * 0.2;
        });

        // Animate pulsing thick lines
        this.scene.children.forEach(child => {
            if (child.userData.isPulsing && child.material) {
                const pulse = Math.sin(time * 3) * 0.5 + 0.5;
                child.material.emissiveIntensity = 0.3 + pulse * 0.5;
                child.material.opacity = 0.6 + pulse * 0.3;
                
                // Scale pulse
                const scale = 1 + pulse * 0.2;
                child.scale.set(scale, 1, scale);
            }
            
            // Animate arrows
            if (child.userData.isArrow) {
                child.userData.animProgress += 0.02;
                if (child.userData.animProgress > 1) {
                    child.userData.animProgress = 0;
                }
                
                // Move arrow along path
                const progress = child.userData.animProgress;
                const start = child.userData.startPos;
                const end = child.userData.endPos;
                
                child.position.lerpVectors(start, end, progress);
                
                // Pulse size
                const pulse = Math.sin(time * 4) * 0.5 + 0.5;
                const scale = 0.8 + pulse * 0.4;
                child.scale.set(scale, scale, scale);
            }
            
            // Fade in labels
            if (child.userData.isLabel && child.userData.fadeIn && child.material) {
                if (child.material.opacity < 1) {
                    child.material.opacity += 0.02;
                }
            }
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

// Initialize the demo
document.addEventListener('DOMContentLoaded', () => {
    new CollaborativeFilteringDemo();
});
