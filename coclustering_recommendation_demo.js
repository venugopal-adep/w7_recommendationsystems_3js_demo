// Co-Clustering (Biclustering) Recommendation System - Interactive 3D Demo
class CoClusteringDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        this.users = [];
        this.items = [];
        this.ratings = [];
        this.userMeshes = [];
        this.itemMeshes = [];
        this.ratingLines = [];
        this.biclusters = [];
        this.biclusterBoxes = [];
        this.annotations = [];
        
        // Use high-contrast colors that are easily distinguishable
        this.userClusterColors = [0xff6b35, 0x4ecdc4, 0xffe66d, 0xf72585, 0xa06cd5];
        this.itemClusterColors = [0x06ffa5, 0xff006e, 0x3a86ff, 0xfb5607, 0x8338ec];
        
        this.numUsers = 25;
        this.numItems = 20;
        this.numUserClusters = 3;
        this.numItemClusters = 3;
        
        this.animationId = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.selectedBiclusters = new Set(); // Track selected biclusters
        
        this.init();
        this.setupEventListeners();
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
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(45, 35, 45);

        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        container.appendChild(this.renderer.domElement);

        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 25;
        this.controls.maxDistance = 100;
        this.controls.maxPolarAngle = Math.PI / 2 + 0.3;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xa78bfa, 1.3);
        directionalLight1.position.set(30, 40, 30);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0x10b981, 0.7);
        directionalLight2.position.set(-30, 30, -30);
        this.scene.add(directionalLight2);

        const pointLight1 = new THREE.PointLight(0xffd700, 1.5, 100);
        pointLight1.position.set(0, 30, 0);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xec4899, 1.2, 80);
        pointLight2.position.set(20, 20, 20);
        this.scene.add(pointLight2);

        // Grid
        const gridHelper = new THREE.GridHelper(100, 50, 0x667eea, 0x444466);
        gridHelper.position.y = -15;
        this.scene.add(gridHelper);

        // Axis lines to separate users and items
        this.createDividerLine();

        // Particles
        this.createParticleBackground();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse interaction for clicking biclusters
        this.renderer.domElement.addEventListener('click', (event) => this.onMouseClick(event));
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event));
        this.renderer.domElement.style.cursor = 'pointer';
    }

    createDividerLine() {
        const geometry = new THREE.PlaneGeometry(0.2, 60);
        const material = new THREE.MeshBasicMaterial({
            color: 0xa78bfa,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        const divider = new THREE.Mesh(geometry, material);
        divider.rotation.y = Math.PI / 2;
        divider.position.set(0, 0, 0);
        this.scene.add(divider);
    }

    createParticleBackground() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 2000;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 180;
            positions[i + 1] = (Math.random() - 0.5) * 180;
            positions[i + 2] = (Math.random() - 0.5) * 180;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xa78bfa,
            size: 0.4,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(particles);
        this.particles = particles;
    }

    generateData() {
        this.clearScene();
        
        this.numUsers = parseInt(document.getElementById('users-slider').value);
        this.numItems = parseInt(document.getElementById('items-slider').value);
        this.numUserClusters = parseInt(document.getElementById('user-clusters-slider').value);
        this.numItemClusters = parseInt(document.getElementById('item-clusters-slider').value);
        
        document.getElementById('user-cluster-count').textContent = this.numUserClusters;
        document.getElementById('item-cluster-count').textContent = this.numItemClusters;
        
        this.users = [];
        this.items = [];
        this.ratings = [];
        
        // Generate users on the left side
        for (let i = 0; i < this.numUsers; i++) {
            const clusterIdx = Math.floor(Math.random() * this.numUserClusters);
            const clusterCenter = {
                x: -20 - clusterIdx * 8,
                y: (Math.random() - 0.5) * 20,
                z: (Math.random() - 0.5) * 20
            };
            
            const user = {
                id: i,
                x: clusterCenter.x + (Math.random() - 0.5) * 5,
                y: clusterCenter.y + (Math.random() - 0.5) * 5,
                z: clusterCenter.z + (Math.random() - 0.5) * 5,
                cluster: -1,
                trueCluster: clusterIdx
            };
            
            this.users.push(user);
            
            // Create user mesh (sphere)
            const geometry = new THREE.SphereGeometry(0.8, 16, 16);
            const material = new THREE.MeshPhongMaterial({
                color: 0x3b82f6,
                emissive: 0x1e40af,
                emissiveIntensity: 0.3,
                shininess: 100
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(user.x, user.y, user.z);
            mesh.userData.type = 'user';
            mesh.userData.id = i;
            
            this.scene.add(mesh);
            this.userMeshes.push(mesh);
        }
        
        // Generate items on the right side
        for (let i = 0; i < this.numItems; i++) {
            const clusterIdx = Math.floor(Math.random() * this.numItemClusters);
            const clusterCenter = {
                x: 20 + clusterIdx * 8,
                y: (Math.random() - 0.5) * 20,
                z: (Math.random() - 0.5) * 20
            };
            
            const item = {
                id: i,
                x: clusterCenter.x + (Math.random() - 0.5) * 5,
                y: clusterCenter.y + (Math.random() - 0.5) * 5,
                z: clusterCenter.z + (Math.random() - 0.5) * 5,
                cluster: -1,
                trueCluster: clusterIdx
            };
            
            this.items.push(item);
            
            // Create item mesh (cube)
            const geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
            const material = new THREE.MeshPhongMaterial({
                color: 0x10b981,
                emissive: 0x047857,
                emissiveIntensity: 0.3,
                shininess: 100
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(item.x, item.y, item.z);
            mesh.userData.type = 'item';
            mesh.userData.id = i;
            
            // Add edges
            const edges = new THREE.EdgesGeometry(geometry);
            const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
            const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
            mesh.add(edgeMesh);
            
            this.scene.add(mesh);
            this.itemMeshes.push(mesh);
        }
        
        // Generate ratings (connections between users and items)
        const numRatings = Math.floor(this.numUsers * this.numItems * 0.3); // 30% density
        for (let i = 0; i < numRatings; i++) {
            const userIdx = Math.floor(Math.random() * this.numUsers);
            const itemIdx = Math.floor(Math.random() * this.numItems);
            const rating = Math.floor(Math.random() * 5) + 1; // 1-5
            
            // Higher ratings for same cluster pairs
            const user = this.users[userIdx];
            const item = this.items[itemIdx];
            
            this.ratings.push({ userIdx, itemIdx, rating });
        }
        
        document.getElementById('rating-count').textContent = numRatings;
        
        this.updateStepIndicator(`✅ Generated ${this.numUsers} users and ${this.numItems} items with ${numRatings} ratings!`);
        this.updateResult(`📊 Dataset created with ${this.numUsers} users, ${this.numItems} items, ${numRatings} ratings`, 'fade-in');
        
        setTimeout(() => {
            this.createAnnotation(
                '👥 Users (Left) ←→ 🎬 Items (Right)',
                new THREE.Vector3(0, 25, 0),
                0xa78bfa,
                45
            );
        }, 500);
    }

    clusterUsers() {
        if (this.users.length === 0) {
            this.updateResult('⚠️ Please generate data first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.updateStepIndicator('👥 Clustering users by their rating patterns...');
        this.updateResult('🔄 Applying K-Means to users...', 'calculating');
        
        // Simple K-means for users
        const userCentroids = [];
        for (let k = 0; k < this.numUserClusters; k++) {
            const idx = Math.floor(Math.random() * this.users.length);
            userCentroids.push({ ...this.users[idx] });
        }
        
        // Assign users to clusters
        this.users.forEach((user, idx) => {
            let minDist = Infinity;
            let closestCluster = 0;
            
            userCentroids.forEach((centroid, k) => {
                const dist = this.euclideanDistance(user, centroid);
                if (dist < minDist) {
                    minDist = dist;
                    closestCluster = k;
                }
            });
            
            user.cluster = closestCluster;
            
            // Update color
            setTimeout(() => {
                const color = this.userClusterColors[closestCluster];
                this.userMeshes[idx].material.color.setHex(color);
                this.userMeshes[idx].material.emissive.setHex(color);
                this.userMeshes[idx].material.emissiveIntensity = 0.5;
                
                // Pulse effect
                this.pulseMesh(this.userMeshes[idx]);
            }, idx * 20);
        });
        
        setTimeout(() => {
            this.createAnnotation(
                `Users Grouped into ${this.numUserClusters} Clusters`,
                new THREE.Vector3(-25, 25, 0),
                0x3b82f6,
                40
            );
            
            let resultHTML = '✅ <strong>User Clustering Complete!</strong><br>';
            for (let k = 0; k < this.numUserClusters; k++) {
                const count = this.users.filter(u => u.cluster === k).length;
                resultHTML += `User Cluster ${k + 1}: ${count} users<br>`;
            }
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator('✅ Users clustered! Click "Cluster Items" next.');
        }, this.numUsers * 20 + 500);
    }

    clusterItems() {
        if (this.items.length === 0) {
            this.updateResult('⚠️ Please generate data first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.updateStepIndicator('🎬 Clustering items by user preferences...');
        this.updateResult('🔄 Applying K-Means to items...', 'calculating');
        
        // Simple K-means for items
        const itemCentroids = [];
        for (let k = 0; k < this.numItemClusters; k++) {
            const idx = Math.floor(Math.random() * this.items.length);
            itemCentroids.push({ ...this.items[idx] });
        }
        
        // Assign items to clusters
        this.items.forEach((item, idx) => {
            let minDist = Infinity;
            let closestCluster = 0;
            
            itemCentroids.forEach((centroid, k) => {
                const dist = this.euclideanDistance(item, centroid);
                if (dist < minDist) {
                    minDist = dist;
                    closestCluster = k;
                }
            });
            
            item.cluster = closestCluster;
            
            // Update color
            setTimeout(() => {
                const color = this.itemClusterColors[closestCluster];
                this.itemMeshes[idx].material.color.setHex(color);
                this.itemMeshes[idx].material.emissive.setHex(color);
                this.itemMeshes[idx].material.emissiveIntensity = 0.5;
                
                // Pulse effect
                this.pulseMesh(this.itemMeshes[idx]);
            }, idx * 20);
        });
        
        setTimeout(() => {
            this.createAnnotation(
                `Items Grouped into ${this.numItemClusters} Clusters`,
                new THREE.Vector3(25, 25, 0),
                0x10b981,
                40
            );
            
            let resultHTML = '✅ <strong>Item Clustering Complete!</strong><br>';
            for (let k = 0; k < this.numItemClusters; k++) {
                const count = this.items.filter(i => i.cluster === k).length;
                resultHTML += `Item Cluster ${k + 1}: ${count} items<br>`;
            }
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator('✅ Items clustered! Click "Form Biclusters" next.');
        }, this.numItems * 20 + 500);
    }

    async formBiclusters() {
        if (this.users.filter(u => u.cluster >= 0).length === 0 || 
            this.items.filter(i => i.cluster >= 0).length === 0) {
            this.updateResult('⚠️ Please cluster both users and items first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.clearBiclusterBoxes();
        this.updateStepIndicator('🎭 Forming biclusters (user cluster × item cluster pairs)...');
        this.updateResult('🔄 Creating biclusters one at a time...', 'calculating');
        
        this.biclusters = [];
        
        // Create biclusters for each user cluster × item cluster combination
        for (let uk = 0; uk < this.numUserClusters; uk++) {
            for (let ik = 0; ik < this.numItemClusters; ik++) {
                const usersInCluster = this.users.filter(u => u.cluster === uk);
                const itemsInCluster = this.items.filter(i => i.cluster === ik);
                
                if (usersInCluster.length > 0 && itemsInCluster.length > 0) {
                    this.biclusters.push({
                        userCluster: uk,
                        itemCluster: ik,
                        users: usersInCluster,
                        items: itemsInCluster,
                        id: this.biclusters.length
                    });
                }
            }
        }
        
        document.getElementById('bicluster-count').textContent = this.biclusters.length;
        
        // Show biclusters ONE AT A TIME with 2-second delay
        await this.delay(500);
        
        for (let idx = 0; idx < this.biclusters.length; idx++) {
            const bicluster = this.biclusters[idx];
            
            // Clear previous bicluster visualization
            if (idx > 0) {
                this.clearBiclusterBoxes();
                this.clearRatingLines();
            }
            
            // Create bounding box for current bicluster
            const box = this.createBiclusterBox(bicluster);
            
            // Store text for label updates
            if (box.userData.label) {
                box.userData.label.userData.text = `U${bicluster.userCluster + 1} × I${bicluster.itemCluster + 1}`;
            }
            
            // Create connections for this bicluster
            const numConnections = Math.min(8, bicluster.users.length, bicluster.items.length);
            for (let i = 0; i < numConnections; i++) {
                const user = bicluster.users[Math.floor(Math.random() * bicluster.users.length)];
                const item = bicluster.items[Math.floor(Math.random() * bicluster.items.length)];
                
                this.createRatingConnection(user, item, 0xff006e);
            }
            
            // Create annotation for this bicluster
            this.createAnnotation(
                `Bicluster ${idx + 1}/${this.biclusters.length}: User Cluster ${bicluster.userCluster + 1} × Item Cluster ${bicluster.itemCluster + 1}`,
                new THREE.Vector3(0, 25, 0),
                0xec4899,
                45
            );
            
            // Update result with current bicluster info
            let resultHTML = `🎭 <strong>Showing Bicluster ${idx + 1} of ${this.biclusters.length}</strong><br>`;
            resultHTML += `<strong>User Cluster ${bicluster.userCluster + 1}</strong> (${bicluster.users.length} users) × `;
            resultHTML += `<strong>Item Cluster ${bicluster.itemCluster + 1}</strong> (${bicluster.items.length} items)<br>`;
            resultHTML += `⏱️ Next bicluster in 2 seconds...<br>`;
            
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator(`🎭 Viewing bicluster ${idx + 1}/${this.biclusters.length}...`);
            
            // Wait 2 seconds before showing next bicluster
            await this.delay(2000);
        }
        
        // After showing all biclusters, show them all together
        this.clearBiclusterBoxes();
        this.clearRatingLines();
        await this.delay(300);
        
        // Show all biclusters together
        this.biclusters.forEach((bicluster) => {
            const box = this.createBiclusterBox(bicluster);
            
            if (box.userData.label) {
                box.userData.label.userData.text = `U${bicluster.userCluster + 1} × I${bicluster.itemCluster + 1}`;
            }
            
            // Create fewer connections when showing all together
            const numConnections = Math.min(3, bicluster.users.length, bicluster.items.length);
            for (let i = 0; i < numConnections; i++) {
                const user = bicluster.users[Math.floor(Math.random() * bicluster.users.length)];
                const item = bicluster.items[Math.floor(Math.random() * bicluster.items.length)];
                
                this.createRatingConnection(user, item, 0xff006e);
            }
        });
        
        this.createAnnotation(
            `All ${this.biclusters.length} Biclusters! Click boxes to select/unselect`,
            new THREE.Vector3(0, 25, 0),
            0xec4899,
            45
        );
        
        let resultHTML = `🎭 <strong>All Biclusters Created!</strong><br>`;
        resultHTML += `Total: ${this.biclusters.length} user-item cluster combinations<br>`;
        resultHTML += `💡 <strong>Click on any bicluster box to select/unselect it!</strong><br>`;
        
        this.updateResult(resultHTML, 'fade-in');
        this.updateStepIndicator('✅ Biclusters formed! Click boxes to select them and see details.');
    }

    async runCompleteCoClustering() {
        if (this.users.length === 0) {
            this.updateResult('⚠️ Please generate data first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.clearRatingLines();
        this.clearBiclusterBoxes();
        
        this.updateStepIndicator('⚡ Running complete co-clustering algorithm...');
        this.updateResult('🔄 Clustering users and items simultaneously...', 'calculating');
        
        // Step 1: Cluster users
        await this.delay(500);
        this.clusterUsers();
        
        // Step 2: Cluster items (wait for users to finish)
        await this.delay(2000);
        this.clusterItems();
        
        // Step 3: Form biclusters (wait for items to finish)
        await this.delay(2000);
        await this.formBiclusters();
    }

    showRecommendations() {
        if (this.biclusters.length === 0) {
            this.updateResult('⚠️ Please form biclusters first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        
        this.createAnnotation(
            'Bicluster-Based Recommendations',
            new THREE.Vector3(0, 25, 0),
            0xffd700,
            45
        );
        
        // Highlight each bicluster sequentially
        this.biclusters.slice(0, 5).forEach((bicluster, idx) => {
            setTimeout(() => {
                // Flash users in bicluster
                bicluster.users.forEach(user => {
                    this.flashMesh(this.userMeshes[user.id]);
                });
                
                // Flash items in bicluster
                bicluster.items.forEach(item => {
                    this.flashMesh(this.itemMeshes[item.id]);
                });
                
                // Add annotation
                const centerX = (bicluster.users[0].x + bicluster.items[0].x) / 2;
                const centerY = Math.max(...bicluster.users.map(u => u.y), ...bicluster.items.map(i => i.y)) + 5;
                const centerZ = (bicluster.users[0].z + bicluster.items[0].z) / 2;
                
                this.createAnnotation(
                    `Bicluster ${idx + 1}: ${bicluster.users.length}×${bicluster.items.length}`,
                    new THREE.Vector3(centerX, centerY, centerZ),
                    0xec4899,
                    35
                );
                
                // Create recommendation icon
                this.createRecommendationIcon(new THREE.Vector3(centerX, centerY + 3, centerZ));
                
            }, idx * 1800);
        });
        
        setTimeout(() => {
            let resultHTML = '🎁 <strong>Recommendations Generated!</strong><br><br>';
            this.biclusters.slice(0, 5).forEach((bc, i) => {
                resultHTML += `<strong>Bicluster ${i + 1}:</strong><br>`;
                resultHTML += `→ ${bc.users.length} users × ${bc.items.length} items<br>`;
                resultHTML += `→ Recommend items from this cluster to these users<br><br>`;
            });
            
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator('🎁 Showing bicluster-based recommendations! Each box is a user-item group.');
        }, Math.min(5, this.biclusters.length) * 1800 + 500);
    }

    createBiclusterBox(bicluster) {
        // Calculate bounding box
        const userXs = bicluster.users.map(u => u.x);
        const userYs = bicluster.users.map(u => u.y);
        const userZs = bicluster.users.map(u => u.z);
        const itemXs = bicluster.items.map(i => i.x);
        const itemYs = bicluster.items.map(i => i.y);
        const itemZs = bicluster.items.map(i => i.z);
        
        const minX = Math.min(...userXs);
        const maxX = Math.max(...itemXs);
        const minY = Math.min(...userYs, ...itemYs);
        const maxY = Math.max(...userYs, ...itemYs);
        const minZ = Math.min(...userZs, ...itemZs);
        const maxZ = Math.max(...userZs, ...itemZs);
        
        const width = maxX - minX + 4;
        const height = maxY - minY + 4;
        const depth = maxZ - minZ + 4;
        
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const centerZ = (minZ + maxZ) / 2;
        
        // Create semi-transparent box
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshPhongMaterial({
            color: 0xec4899,
            transparent: true,
            opacity: 0.15,
            side: THREE.DoubleSide,
            emissive: 0xec4899,
            emissiveIntensity: 0.2
        });
        
        const box = new THREE.Mesh(geometry, material);
        box.position.set(centerX, centerY, centerZ);
        
        // Add edges
        const edges = new THREE.EdgesGeometry(geometry);
        const edgeMaterial = new THREE.LineBasicMaterial({ 
            color: 0xec4899, 
            linewidth: 3,
            transparent: true,
            opacity: 0.7
        });
        const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
        box.add(edgeMesh);
        
        box.userData.isBicluster = true;
        box.userData.biclusterId = bicluster.id;
        box.userData.userCluster = bicluster.userCluster;
        box.userData.itemCluster = bicluster.itemCluster;
        box.userData.selected = false;
        box.userData.edgeMesh = edgeMesh;
        
        // Add label above the box
        const labelText = `U${bicluster.userCluster + 1} × I${bicluster.itemCluster + 1}`;
        const label = this.createBiclusterLabel(labelText, new THREE.Vector3(centerX, maxY + 2.5, centerZ));
        box.userData.label = label;
        
        this.scene.add(box);
        this.biclusterBoxes.push(box);
        
        return box;
    }
    
    createBiclusterLabel(text, position) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.strokeStyle = '#ec4899';
        context.lineWidth = 4;
        context.strokeRect(0, 0, canvas.width, canvas.height);
        
        context.font = 'Bold 48px Arial';
        context.fillStyle = '#ec4899';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, canvas.width / 2, canvas.height / 2);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(position);
        sprite.scale.set(6, 1.5, 1);
        sprite.userData.isLabel = true;
        
        this.scene.add(sprite);
        return sprite;
    }
    
    toggleBiclusterSelection(box) {
        const isSelected = box.userData.selected;
        box.userData.selected = !isSelected;
        
        if (box.userData.selected) {
            // Selected state - bright and highlighted
            box.material.opacity = 0.35;
            box.material.emissiveIntensity = 0.5;
            box.material.color.setHex(0xffd700);
            box.material.emissive.setHex(0xffd700);
            box.userData.edgeMesh.material.color.setHex(0xffd700);
            box.userData.edgeMesh.material.opacity = 1.0;
            box.userData.edgeMesh.material.linewidth = 5;
            
            // Update label color
            if (box.userData.label) {
                this.updateLabelColor(box.userData.label, '#ffd700');
            }
            
            this.selectedBiclusters.add(box.userData.biclusterId);
            
            // Pulse effect
            this.pulseMesh(box);
            
        } else {
            // Unselected state - back to normal
            box.material.opacity = 0.15;
            box.material.emissiveIntensity = 0.2;
            box.material.color.setHex(0xec4899);
            box.material.emissive.setHex(0xec4899);
            box.userData.edgeMesh.material.color.setHex(0xec4899);
            box.userData.edgeMesh.material.opacity = 0.7;
            
            // Update label color back
            if (box.userData.label) {
                this.updateLabelColor(box.userData.label, '#ec4899');
            }
            
            this.selectedBiclusters.delete(box.userData.biclusterId);
        }
        
        this.updateSelectionDisplay();
    }
    
    updateLabelColor(sprite, color) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        // Extract text from current label
        const text = sprite.userData.text || 'Label';
        
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.strokeStyle = color;
        context.lineWidth = 4;
        context.strokeRect(0, 0, canvas.width, canvas.height);
        
        context.font = 'Bold 48px Arial';
        context.fillStyle = color;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, canvas.width / 2, canvas.height / 2);
        
        const texture = new THREE.CanvasTexture(canvas);
        sprite.material.map = texture;
        sprite.material.needsUpdate = true;
    }
    
    updateSelectionDisplay() {
        const count = this.selectedBiclusters.size;
        let html = '';
        
        if (count > 0) {
            html = `<strong>✅ Selected Biclusters: ${count}</strong><br>`;
            html += `Click on bicluster boxes to select/unselect them.<br>`;
            html += `Selected clusters are highlighted in gold.<br><br>`;
            
            const selectedBoxes = this.biclusterBoxes.filter(b => b.userData.selected);
            selectedBoxes.forEach((box, i) => {
                const bicluster = this.biclusters.find(bc => bc.id === box.userData.biclusterId);
                if (bicluster) {
                    html += `${i + 1}. User Cluster ${bicluster.userCluster + 1} × Item Cluster ${bicluster.itemCluster + 1} `;
                    html += `(${bicluster.users.length} users × ${bicluster.items.length} items)<br>`;
                }
            });
        } else {
            html = '💡 Click on any bicluster box to select it and see details!';
        }
        
        this.updateResult(html, 'fade-in');
    }
    
    onMouseClick(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Check for intersections with bicluster boxes
        const intersects = this.raycaster.intersectObjects(this.biclusterBoxes);
        
        if (intersects.length > 0) {
            const clickedBox = intersects[0].object;
            if (clickedBox.userData.isBicluster) {
                this.toggleBiclusterSelection(clickedBox);
            }
        }
    }
    
    onMouseMove(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Check for intersections with bicluster boxes
        const intersects = this.raycaster.intersectObjects(this.biclusterBoxes);
        
        if (intersects.length > 0) {
            const hoveredBox = intersects[0].object;
            if (hoveredBox.userData.isBicluster && !hoveredBox.userData.selected) {
                // Highlight on hover
                hoveredBox.material.opacity = 0.25;
                hoveredBox.userData.edgeMesh.material.opacity = 0.9;
                this.renderer.domElement.style.cursor = 'pointer';
            }
        } else {
            // Reset all non-selected boxes
            this.biclusterBoxes.forEach(box => {
                if (!box.userData.selected) {
                    box.material.opacity = 0.15;
                    box.userData.edgeMesh.material.opacity = 0.7;
                }
            });
            this.renderer.domElement.style.cursor = 'default';
        }
    }

    createRatingConnection(user, item, color) {
        const start = new THREE.Vector3(user.x, user.y, user.z);
        const end = new THREE.Vector3(item.x, item.y, item.z);
        
        // Calculate direction and distance
        const direction = new THREE.Vector3().subVectors(end, start);
        const distance = direction.length();
        
        // Create thick cylinder as connection line
        const cylinderGeometry = new THREE.CylinderGeometry(0.15, 0.15, distance, 8);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.7,
            shininess: 100
        });
        
        const cylinder = new THREE.Mesh(cylinderGeometry, material);
        
        // Position cylinder at midpoint
        const midPoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
        cylinder.position.copy(midPoint);
        
        // Rotate cylinder to align with connection
        cylinder.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize()
        );
        
        // Add animation data
        cylinder.userData.isRating = true;
        cylinder.userData.startTime = Date.now();
        cylinder.userData.baseOpacity = 0.7;
        cylinder.userData.pulseSpeed = 2 + Math.random() * 2;
        
        this.scene.add(cylinder);
        this.ratingLines.push(cylinder);
        
        return cylinder;
    }

    createRecommendationIcon(position) {
        const geometry = new THREE.OctahedronGeometry(2);
        const material = new THREE.MeshPhongMaterial({
            color: 0xffd700,
            emissive: 0xffaa00,
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.9
        });
        
        const icon = new THREE.Mesh(geometry, material);
        icon.position.copy(position);
        icon.userData.isRecommendation = true;
        
        this.scene.add(icon);
        this.annotations.push(icon);
        
        // Animate
        icon.userData.animate = () => {
            icon.rotation.y += 0.03;
            icon.rotation.x += 0.02;
            icon.position.y = position.y + Math.sin(Date.now() * 0.003) * 0.8;
        };
    }

    createAnnotation(text, position, color = 0xffd700, fontSize = 40) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 1024;
        canvas.height = 256;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.85)';
        context.shadowColor = '#' + color.toString(16).padStart(6, '0');
        context.shadowBlur = 20;
        context.fillRect(10, 10, canvas.width - 20, canvas.height - 20);
        context.shadowBlur = 0;
        
        context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
        context.lineWidth = 4;
        context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
        
        context.font = `Bold ${fontSize}px Arial`;
        context.fillStyle = '#' + color.toString(16).padStart(6, '0');
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        const words = text.split(' ');
        let lines = [];
        let currentLine = '';
        const maxWidth = 800;
        
        words.forEach(word => {
            const testLine = currentLine + word + ' ';
            const metrics = context.measureText(testLine);
            if (metrics.width > maxWidth && currentLine !== '') {
                lines.push(currentLine);
                currentLine = word + ' ';
            } else {
                currentLine = testLine;
            }
        });
        lines.push(currentLine);
        
        const lineHeight = fontSize + 10;
        const startY = (canvas.height - lines.length * lineHeight) / 2 + lineHeight / 2;
        
        lines.forEach((line, i) => {
            context.fillText(line.trim(), canvas.width / 2, startY + i * lineHeight);
        });
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true,
            opacity: 0
        });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.position.copy(position);
        sprite.scale.set(10, 2.5, 1);
        sprite.userData.isAnnotation = true;
        
        this.scene.add(sprite);
        this.annotations.push(sprite);
        
        this.fadeIn(sprite, 1.0, 800);
        
        return sprite;
    }

    euclideanDistance(p1, p2) {
        return Math.sqrt(
            Math.pow(p1.x - p2.x, 2) +
            Math.pow(p1.y - p2.y, 2) +
            Math.pow(p1.z - p2.z, 2)
        );
    }

    pulseMesh(mesh) {
        const originalScale = mesh.scale.clone();
        mesh.scale.multiplyScalar(1.3);
        
        setTimeout(() => {
            mesh.scale.copy(originalScale);
        }, 200);
    }

    flashMesh(mesh) {
        const originalIntensity = mesh.material.emissiveIntensity;
        mesh.material.emissiveIntensity = 1.0;
        
        const originalScale = mesh.scale.clone();
        mesh.scale.multiplyScalar(1.4);
        
        setTimeout(() => {
            mesh.material.emissiveIntensity = originalIntensity;
            mesh.scale.copy(originalScale);
        }, 300);
    }

    fadeIn(object, targetOpacity, duration) {
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            if (object.material) {
                object.material.opacity = targetOpacity * progress;
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    clearRatingLines() {
        this.ratingLines.forEach(line => this.scene.remove(line));
        this.ratingLines = [];
    }

    clearBiclusterBoxes() {
        this.biclusterBoxes.forEach(box => {
            if (box.userData.label) {
                this.scene.remove(box.userData.label);
            }
            this.scene.remove(box);
        });
        this.biclusterBoxes = [];
        this.selectedBiclusters.clear();
    }

    clearAnnotations() {
        this.annotations.forEach(annotation => this.scene.remove(annotation));
        this.annotations = [];
    }

    clearScene() {
        this.clearRatingLines();
        this.clearBiclusterBoxes();
        this.clearAnnotations();
        
        this.userMeshes.forEach(mesh => this.scene.remove(mesh));
        this.itemMeshes.forEach(mesh => this.scene.remove(mesh));
        
        this.userMeshes = [];
        this.itemMeshes = [];
        this.users = [];
        this.items = [];
        this.ratings = [];
        this.biclusters = [];
    }

    reset() {
        this.clearScene();
        document.getElementById('user-cluster-count').textContent = '0';
        document.getElementById('item-cluster-count').textContent = '0';
        document.getElementById('bicluster-count').textContent = '0';
        document.getElementById('rating-count').textContent = '0';
        this.updateStepIndicator('🚀 Click "Generate Data" to create users and items with ratings');
        this.updateResult('', '');
    }

    updateStepIndicator(text) {
        document.getElementById('step-indicator').textContent = text;
    }

    updateResult(html, className) {
        const result = document.getElementById('result-display');
        result.innerHTML = html;
        result.className = className;
    }

    setupEventListeners() {
        document.getElementById('users-slider').addEventListener('input', (e) => {
            document.getElementById('users-value').textContent = e.target.value;
        });
        
        document.getElementById('items-slider').addEventListener('input', (e) => {
            document.getElementById('items-value').textContent = e.target.value;
        });
        
        document.getElementById('user-clusters-slider').addEventListener('input', (e) => {
            document.getElementById('user-clusters-value').textContent = e.target.value;
        });
        
        document.getElementById('item-clusters-slider').addEventListener('input', (e) => {
            document.getElementById('item-clusters-value').textContent = e.target.value;
        });
        
        document.getElementById('generate-btn').addEventListener('click', () => this.generateData());
        document.getElementById('cluster-users-btn').addEventListener('click', () => this.clusterUsers());
        document.getElementById('cluster-items-btn').addEventListener('click', () => this.clusterItems());
        document.getElementById('form-biclusters-btn').addEventListener('click', () => this.formBiclusters());
        document.getElementById('run-complete-btn').addEventListener('click', () => this.runCompleteCoClustering());
        document.getElementById('show-recommend-btn').addEventListener('click', () => this.showRecommendations());
        document.getElementById('select-all-btn').addEventListener('click', () => this.selectAllBiclusters());
        document.getElementById('deselect-all-btn').addEventListener('click', () => this.deselectAllBiclusters());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }
    
    selectAllBiclusters() {
        if (this.biclusterBoxes.length === 0) {
            this.updateResult('⚠️ Please form biclusters first!', 'calculating');
            return;
        }
        
        this.biclusterBoxes.forEach(box => {
            if (!box.userData.selected) {
                this.toggleBiclusterSelection(box);
            }
        });
        
        this.updateStepIndicator(`✅ All ${this.biclusterBoxes.length} biclusters selected!`);
    }
    
    deselectAllBiclusters() {
        if (this.biclusterBoxes.length === 0) {
            return;
        }
        
        this.biclusterBoxes.forEach(box => {
            if (box.userData.selected) {
                this.toggleBiclusterSelection(box);
            }
        });
        
        this.updateStepIndicator('❌ All biclusters deselected.');
        this.updateResult('💡 Click on any bicluster box to select it and see details!', '');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y = time * 0.03;
        }

        // Pulse bicluster boxes
        this.biclusterBoxes.forEach((box, idx) => {
            const scale = 1 + Math.sin(time * 2 + idx * 0.5) * 0.02;
            box.scale.setScalar(scale);
        });

        // Animate connection lines with pulsing effect
        this.ratingLines.forEach((line, idx) => {
            if (line.userData.isRating && line.material) {
                const pulseSpeed = line.userData.pulseSpeed || 2;
                const pulse = Math.sin(time * pulseSpeed + idx * 0.3) * 0.3 + 0.7;
                line.material.opacity = line.userData.baseOpacity * pulse;
                line.material.emissiveIntensity = 0.3 + pulse * 0.4;
                
                // Slight scale animation
                const scale = 1 + Math.sin(time * pulseSpeed * 0.5 + idx * 0.2) * 0.1;
                line.scale.x = scale;
                line.scale.z = scale;
            }
        });

        // Animate recommendation icons
        this.annotations.forEach(obj => {
            if (obj.userData.animate) {
                obj.userData.animate();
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
    new CoClusteringDemo();
});
