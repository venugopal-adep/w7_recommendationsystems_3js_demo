// Clustering-Based Recommendation System - Interactive 3D Demo
class ClusteringRecommendationDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.users = [];
        this.centroids = [];
        this.userMeshes = [];
        this.centroidMeshes = [];
        this.connections = [];
        this.annotations = [];
        this.arrows = [];
        this.clusterColors = [
            0xef4444, // red
            0x3b82f6, // blue
            0x10b981, // green
            0xf59e0b, // orange
            0x8b5cf6, // purple
            0xec4899, // pink
            0x06b6d4, // cyan
            0xf97316  // orange-red
        ];
        this.numUsers = 30;
        this.numClusters = 5;
        this.iterations = 0;
        this.animationId = null;
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        const container = document.getElementById('canvas-container');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 40, 150);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(35, 30, 35);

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
        this.controls.maxDistance = 80;
        this.controls.maxPolarAngle = Math.PI / 2 + 0.2;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xa78bfa, 1.2);
        directionalLight1.position.set(20, 30, 20);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0x10b981, 0.6);
        directionalLight2.position.set(-20, 20, -20);
        this.scene.add(directionalLight2);

        const pointLight = new THREE.PointLight(0xffd700, 1.5, 80);
        pointLight.position.set(0, 25, 0);
        this.scene.add(pointLight);

        // Grid
        const gridHelper = new THREE.GridHelper(80, 40, 0x667eea, 0x444466);
        gridHelper.position.y = -10;
        this.scene.add(gridHelper);

        // Axis helper
        const axesHelper = new THREE.AxesHelper(15);
        axesHelper.position.set(-25, -9, -25);
        this.scene.add(axesHelper);

        // Particles
        this.createParticleBackground();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createParticleBackground() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 1500;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 150;
            positions[i + 1] = (Math.random() - 0.5) * 150;
            positions[i + 2] = (Math.random() - 0.5) * 150;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xa78bfa,
            size: 0.3,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });

        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        this.scene.add(particles);
        this.particles = particles;
    }

    generateUsers() {
        this.clearScene();
        this.iterations = 0;
        this.updateIterationCount(0);
        
        this.users = [];
        this.userMeshes = [];
        
        const numUsers = parseInt(document.getElementById('users-slider').value);
        this.numUsers = numUsers;
        this.numClusters = parseInt(document.getElementById('clusters-slider').value);
        
        document.getElementById('cluster-count').textContent = this.numClusters;
        
        // Generate users in 3D space with some natural clustering
        for (let i = 0; i < numUsers; i++) {
            // Create natural clusters by generating around random centers
            const clusterCenter = Math.floor(Math.random() * 5);
            const centers = [
                { x: -15, y: 5, z: -15 },
                { x: 15, y: 3, z: -10 },
                { x: -10, y: 7, z: 15 },
                { x: 12, y: 4, z: 12 },
                { x: 0, y: 6, z: 0 }
            ];
            
            const center = centers[clusterCenter];
            const spread = 8;
            
            const user = {
                x: center.x + (Math.random() - 0.5) * spread,
                y: center.y + (Math.random() - 0.5) * spread,
                z: center.z + (Math.random() - 0.5) * spread,
                cluster: -1,
                id: i
            };
            
            this.users.push(user);
            
            // Create user mesh
            const geometry = new THREE.SphereGeometry(0.5, 16, 16);
            const material = new THREE.MeshPhongMaterial({
                color: 0x888888,
                emissive: 0x444444,
                emissiveIntensity: 0.3,
                shininess: 100
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(user.x, user.y, user.z);
            mesh.userData.userId = i;
            mesh.castShadow = true;
            
            this.scene.add(mesh);
            this.userMeshes.push(mesh);
        }
        
        this.updateStepIndicator(`✅ Generated ${numUsers} users! Click "Initialize Centroids" to start clustering.`);
        this.updateResult(`📊 Created ${numUsers} users with diverse preferences in 3D space.`, 'fade-in');
        
        // Add annotation
        setTimeout(() => {
            this.createAnnotation(
                `${numUsers} Users Generated with Different Preferences`,
                new THREE.Vector3(0, 20, 0),
                0xa78bfa,
                45
            );
        }, 500);
    }

    initializeCentroids() {
        if (this.users.length === 0) {
            this.updateResult('⚠️ Please generate users first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.clearCentroids();
        this.iterations = 0;
        this.updateIterationCount(0);
        
        // K-means++ initialization for better initial centroids
        this.centroids = [];
        
        // Choose first centroid randomly
        const firstIdx = Math.floor(Math.random() * this.users.length);
        this.centroids.push({ ...this.users[firstIdx], cluster: 0 });
        
        // Choose remaining centroids using K-means++
        for (let k = 1; k < this.numClusters; k++) {
            const distances = this.users.map(user => {
                let minDist = Infinity;
                this.centroids.forEach(centroid => {
                    const dist = this.euclideanDistance(user, centroid);
                    if (dist < minDist) minDist = dist;
                });
                return minDist;
            });
            
            const totalDist = distances.reduce((a, b) => a + b, 0);
            const probabilities = distances.map(d => d / totalDist);
            
            // Choose next centroid with probability proportional to distance
            let rand = Math.random();
            let cumSum = 0;
            let chosenIdx = 0;
            
            for (let i = 0; i < probabilities.length; i++) {
                cumSum += probabilities[i];
                if (rand <= cumSum) {
                    chosenIdx = i;
                    break;
                }
            }
            
            this.centroids.push({ ...this.users[chosenIdx], cluster: k });
        }
        
        // Create centroid meshes
        this.centroids.forEach((centroid, i) => {
            const geometry = new THREE.SphereGeometry(1.2, 20, 20);
            const material = new THREE.MeshPhongMaterial({
                color: 0xffd700,
                emissive: 0xffaa00,
                emissiveIntensity: 0.5,
                shininess: 150
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(centroid.x, centroid.y, centroid.z);
            
            // Add glow effect
            const glowGeometry = new THREE.SphereGeometry(1.5, 20, 20);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0xffd700,
                transparent: true,
                opacity: 0.3
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            mesh.add(glow);
            
            // Add star shape
            this.addStarToMesh(mesh);
            
            this.scene.add(mesh);
            this.centroidMeshes.push(mesh);
            
            // Add label
            const label = this.createTextLabel(`C${i + 1}`, new THREE.Vector3(centroid.x, centroid.y + 2, centroid.z));
            this.annotations.push(label);
        });
        
        this.updateStepIndicator(`📍 Initialized ${this.numClusters} centroids! Click "Assign to Clusters" next.`);
        this.updateResult(`✨ K-means++ initialization: ${this.numClusters} centroids placed strategically.`, 'fade-in');
        
        setTimeout(() => {
            this.createAnnotation(
                `${this.numClusters} Cluster Centers Initialized`,
                new THREE.Vector3(0, 20, 0),
                0xffd700,
                45
            );
        }, 500);
    }

    addStarToMesh(mesh) {
        const starShape = new THREE.Shape();
        const outerRadius = 0.8;
        const innerRadius = 0.3;
        const points = 5;
        
        for (let i = 0; i < points * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / points;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) {
                starShape.moveTo(x, y);
            } else {
                starShape.lineTo(x, y);
            }
        }
        starShape.closePath();
        
        const extrudeSettings = { depth: 0.2, bevelEnabled: false };
        const geometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
        const material = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            emissive: 0xffff00,
            emissiveIntensity: 0.7
        });
        
        const star = new THREE.Mesh(geometry, material);
        star.rotation.x = Math.PI / 2;
        star.position.z = 1.5;
        mesh.add(star);
    }

    assignToClusters() {
        if (this.centroids.length === 0) {
            this.updateResult('⚠️ Please initialize centroids first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.clearConnections();
        
        // Assign each user to nearest centroid
        this.users.forEach((user, idx) => {
            let minDist = Infinity;
            let closestCluster = 0;
            
            this.centroids.forEach((centroid, k) => {
                const dist = this.euclideanDistance(user, centroid);
                if (dist < minDist) {
                    minDist = dist;
                    closestCluster = k;
                }
            });
            
            user.cluster = closestCluster;
            
            // Update user mesh color
            const color = this.clusterColors[closestCluster];
            this.userMeshes[idx].material.color.setHex(color);
            this.userMeshes[idx].material.emissive.setHex(color);
            this.userMeshes[idx].material.emissiveIntensity = 0.4;
            
            // Create connection line
            setTimeout(() => {
                this.createConnectionLine(user, this.centroids[closestCluster], color);
            }, idx * 10);
        });
        
        // Calculate cluster sizes
        const clusterSizes = new Array(this.numClusters).fill(0);
        this.users.forEach(user => clusterSizes[user.cluster]++);
        
        this.updateStepIndicator(`🎯 Users assigned to clusters! Click "Update Centroids" to refine.`);
        
        let resultHTML = '✅ <strong>Assignment Complete!</strong><br>';
        clusterSizes.forEach((size, i) => {
            resultHTML += `Cluster ${i + 1}: ${size} users<br>`;
        });
        
        this.updateResult(resultHTML, 'fade-in');
        
        setTimeout(() => {
            this.createAnnotation(
                'Users Assigned to Nearest Cluster Centers',
                new THREE.Vector3(0, 20, 0),
                0x10b981,
                45
            );
        }, 500);
    }

    updateCentroids() {
        if (this.users.length === 0 || this.centroids.length === 0) {
            this.updateResult('⚠️ Please initialize and assign first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.iterations++;
        this.updateIterationCount(this.iterations);
        
        const oldCentroids = this.centroids.map(c => ({ ...c }));
        let changed = false;
        
        // Calculate new centroids as mean of assigned users
        for (let k = 0; k < this.numClusters; k++) {
            const clusterUsers = this.users.filter(u => u.cluster === k);
            
            if (clusterUsers.length > 0) {
                const newX = clusterUsers.reduce((sum, u) => sum + u.x, 0) / clusterUsers.length;
                const newY = clusterUsers.reduce((sum, u) => sum + u.y, 0) / clusterUsers.length;
                const newZ = clusterUsers.reduce((sum, u) => sum + u.z, 0) / clusterUsers.length;
                
                const movement = Math.sqrt(
                    Math.pow(newX - this.centroids[k].x, 2) +
                    Math.pow(newY - this.centroids[k].y, 2) +
                    Math.pow(newZ - this.centroids[k].z, 2)
                );
                
                if (movement > 0.1) changed = true;
                
                this.centroids[k].x = newX;
                this.centroids[k].y = newY;
                this.centroids[k].z = newZ;
                
                // Animate centroid movement
                this.animatePosition(
                    this.centroidMeshes[k],
                    new THREE.Vector3(newX, newY, newZ),
                    800
                );
                
                // Update label position
                const labelIdx = this.numClusters - k - 1;
                if (this.annotations[labelIdx]) {
                    this.animatePosition(
                        this.annotations[labelIdx],
                        new THREE.Vector3(newX, newY + 2, newZ),
                        800
                    );
                }
            }
        }
        
        const status = changed ? 'Centroids moved!' : 'Converged!';
        this.updateStepIndicator(`🔄 ${status} (Iteration ${this.iterations}). ${changed ? 'Click "Assign to Clusters" again.' : 'Clustering complete!'}`);
        this.updateResult(`✨ <strong>Centroids Updated</strong><br>Iteration: ${this.iterations}<br>Status: ${status}`, 'fade-in');
        
        if (!changed) {
            setTimeout(() => {
                this.createAnnotation(
                    '🎉 K-Means Converged! Clusters are Stable!',
                    new THREE.Vector3(0, 20, 0),
                    0x10b981,
                    45
                );
            }, 1000);
        }
    }

    runCompleteKMeans() {
        if (this.users.length === 0) {
            this.updateResult('⚠️ Please generate users first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.clearCentroids();
        this.clearConnections();
        this.iterations = 0;
        
        this.updateStepIndicator('⚡ Running complete K-Means algorithm...');
        this.updateResult('🔄 Computing optimal clusters...', 'calculating');
        
        // Initialize
        setTimeout(() => {
            this.initializeCentroids();
            
            // Run iterations
            let iteration = 0;
            const maxIterations = 15;
            
            const runIteration = () => {
                if (iteration >= maxIterations) {
                    this.updateStepIndicator(`✅ K-Means complete after ${iteration} iterations!`);
                    this.createAnnotation(
                        '✅ Clustering Complete! Users Grouped by Preferences',
                        new THREE.Vector3(0, 20, 0),
                        0x10b981,
                        45
                    );
                    return;
                }
                
                setTimeout(() => {
                    this.assignToClusters();
                    
                    setTimeout(() => {
                        const oldCentroids = this.centroids.map(c => ({ ...c }));
                        this.updateCentroids();
                        
                        // Check convergence
                        let maxMovement = 0;
                        this.centroids.forEach((c, i) => {
                            const movement = Math.sqrt(
                                Math.pow(c.x - oldCentroids[i].x, 2) +
                                Math.pow(c.y - oldCentroids[i].y, 2) +
                                Math.pow(c.z - oldCentroids[i].z, 2)
                            );
                            if (movement > maxMovement) maxMovement = movement;
                        });
                        
                        iteration++;
                        
                        if (maxMovement < 0.1) {
                            this.updateStepIndicator(`✅ Converged after ${iteration} iterations!`);
                            this.createAnnotation(
                                '🎉 Optimal Clusters Found!',
                                new THREE.Vector3(0, 20, 0),
                                0x10b981,
                                45
                            );
                        } else {
                            runIteration();
                        }
                    }, 1200);
                }, 1000);
            };
            
            runIteration();
        }, 500);
    }

    showRecommendations() {
        if (this.users.length === 0 || this.centroids.length === 0) {
            this.updateResult('⚠️ Please run clustering first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        
        // Show cluster recommendations
        this.createAnnotation(
            'Cluster-Based Recommendations Active',
            new THREE.Vector3(0, 20, 0),
            0xa78bfa,
            45
        );
        
        // Highlight each cluster sequentially
        for (let k = 0; k < this.numClusters; k++) {
            setTimeout(() => {
                // Flash cluster users
                const clusterUsers = this.users.filter(u => u.cluster === k);
                clusterUsers.forEach(user => {
                    const mesh = this.userMeshes[user.id];
                    this.flashMesh(mesh);
                });
                
                // Add cluster info
                const centroid = this.centroids[k];
                const annotation = this.createAnnotation(
                    `Cluster ${k + 1}: ${clusterUsers.length} users with similar tastes`,
                    new THREE.Vector3(centroid.x, centroid.y + 4, centroid.z),
                    this.clusterColors[k],
                    38
                );
                
                // Create recommendation icon
                this.createRecommendationIcon(centroid);
                
            }, k * 1500);
        }
        
        setTimeout(() => {
            let resultHTML = '🎁 <strong>Recommendations Generated!</strong><br><br>';
            for (let k = 0; k < this.numClusters; k++) {
                const clusterUsers = this.users.filter(u => u.cluster === k);
                resultHTML += `<strong>Cluster ${k + 1}:</strong> ${clusterUsers.length} users<br>`;
                resultHTML += `→ Recommend popular items in this cluster<br><br>`;
            }
            this.updateResult(resultHTML, 'fade-in');
        }, this.numClusters * 1500 + 500);
        
        this.updateStepIndicator('🎁 Showing cluster-based recommendations for each user segment!');
    }

    createRecommendationIcon(centroid) {
        const geometry = new THREE.OctahedronGeometry(1.5);
        const material = new THREE.MeshPhongMaterial({
            color: 0xff69b4,
            emissive: 0xff1493,
            emissiveIntensity: 0.6,
            transparent: true,
            opacity: 0.8
        });
        
        const icon = new THREE.Mesh(geometry, material);
        icon.position.set(centroid.x, centroid.y + 5, centroid.z);
        icon.userData.isRecommendation = true;
        
        this.scene.add(icon);
        this.annotations.push(icon);
        
        // Animate rotation and floating
        const animate = () => {
            icon.rotation.y += 0.03;
            icon.rotation.x += 0.01;
            icon.position.y = centroid.y + 5 + Math.sin(Date.now() * 0.003) * 0.5;
        };
        
        icon.userData.animate = animate;
    }

    euclideanDistance(p1, p2) {
        return Math.sqrt(
            Math.pow(p1.x - p2.x, 2) +
            Math.pow(p1.y - p2.y, 2) +
            Math.pow(p1.z - p2.z, 2)
        );
    }

    createConnectionLine(user, centroid, color) {
        const points = [
            new THREE.Vector3(user.x, user.y, user.z),
            new THREE.Vector3(centroid.x, centroid.y, centroid.z)
        ];
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3,
            linewidth: 1
        });
        
        const line = new THREE.Line(geometry, material);
        line.userData.isConnection = true;
        this.scene.add(line);
        this.connections.push(line);
    }

    createTextLabel(text, position, color = 0xffffff, scale = { x: 3, y: 0.8, z: 1 }) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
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
        sprite.scale.set(scale.x, scale.y, scale.z);
        
        this.scene.add(sprite);
        return sprite;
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

    flashMesh(mesh) {
        const originalIntensity = mesh.material.emissiveIntensity;
        mesh.material.emissiveIntensity = 1.0;
        
        const originalScale = mesh.scale.clone();
        mesh.scale.multiplyScalar(1.5);
        
        setTimeout(() => {
            mesh.material.emissiveIntensity = originalIntensity;
            mesh.scale.copy(originalScale);
        }, 300);
    }

    animatePosition(object, targetPos, duration) {
        const startPos = object.position.clone();
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeInOutCubic(progress);
            
            object.position.lerpVectors(startPos, targetPos, eased);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    clearConnections() {
        this.connections.forEach(conn => this.scene.remove(conn));
        this.connections = [];
    }

    clearCentroids() {
        this.centroidMeshes.forEach(mesh => this.scene.remove(mesh));
        this.centroidMeshes = [];
    }

    clearAnnotations() {
        this.annotations.forEach(annotation => {
            this.scene.remove(annotation);
        });
        this.annotations = [];
    }

    clearScene() {
        this.clearConnections();
        this.clearCentroids();
        this.clearAnnotations();
        
        this.userMeshes.forEach(mesh => this.scene.remove(mesh));
        this.userMeshes = [];
        this.users = [];
        this.centroids = [];
    }

    reset() {
        this.clearScene();
        this.iterations = 0;
        this.updateIterationCount(0);
        document.getElementById('cluster-count').textContent = this.numClusters;
        this.updateStepIndicator('🚀 Click "Generate Users" to create a dataset of users with preferences');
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

    updateIterationCount(count) {
        document.getElementById('iteration-count').textContent = count;
    }

    setupEventListeners() {
        document.getElementById('users-slider').addEventListener('input', (e) => {
            document.getElementById('users-value').textContent = e.target.value;
        });
        
        document.getElementById('clusters-slider').addEventListener('input', (e) => {
            document.getElementById('clusters-value').textContent = e.target.value;
            this.numClusters = parseInt(e.target.value);
        });
        
        document.getElementById('generate-btn').addEventListener('click', () => this.generateUsers());
        document.getElementById('init-centroids-btn').addEventListener('click', () => this.initializeCentroids());
        document.getElementById('assign-btn').addEventListener('click', () => this.assignToClusters());
        document.getElementById('update-btn').addEventListener('click', () => this.updateCentroids());
        document.getElementById('run-kmeans-btn').addEventListener('click', () => this.runCompleteKMeans());
        document.getElementById('show-recommend-btn').addEventListener('click', () => this.showRecommendations());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Rotate particles slowly
        if (this.particles) {
            this.particles.rotation.y = time * 0.05;
        }

        // Animate centroid glow
        this.centroidMeshes.forEach(mesh => {
            if (mesh.children[0]) {
                mesh.children[0].scale.setScalar(1 + Math.sin(time * 2) * 0.1);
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
    new ClusteringRecommendationDemo();
});
