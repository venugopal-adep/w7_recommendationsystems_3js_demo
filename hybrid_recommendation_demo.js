class HybridRecommendationDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        this.users = [];
        this.items = [];
        this.targetUser = null;
        this.combiner = null;
        this.hybridResult = null;
        
        this.cfConnections = [];
        this.contentConnections = [];
        this.hybridConnections = [];
        
        this.currentStep = 0;
        this.cfScore = 0;
        this.contentScore = 0;
        this.alpha = 0.6; // Weight for hybrid combination
        
        // Add roundRect polyfill for older browsers
        if (!CanvasRenderingContext2D.prototype.roundRect) {
            CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
                this.beginPath();
                this.moveTo(x + radius, y);
                this.lineTo(x + width - radius, y);
                this.arcTo(x + width, y, x + width, y + radius, radius);
                this.lineTo(x + width, y + height - radius);
                this.arcTo(x + width, y + height, x + width - radius, y + height, radius);
                this.lineTo(x + radius, y + height);
                this.arcTo(x, y + height, x, y + height - radius, radius);
                this.lineTo(x, y + radius);
                this.arcTo(x, y, x + radius, y, radius);
                this.closePath();
            };
        }
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        const container = document.getElementById('canvas-container');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            60,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 8, 20);
        this.camera.lookAt(0, 0, 0);
        
        // Renderer setup
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        container.appendChild(this.renderer.domElement);
        
        // Controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.maxDistance = 40;
        this.controls.minDistance = 5;
        
        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight1.position.set(10, 10, 10);
        this.scene.add(directionalLight1);
        
        const directionalLight2 = new THREE.DirectionalLight(0x667eea, 0.5);
        directionalLight2.position.set(-10, 5, -10);
        this.scene.add(directionalLight2);
        
        // Add grid helper
        const gridHelper = new THREE.GridHelper(30, 30, 0x444444, 0x222222);
        gridHelper.position.y = -5;
        this.scene.add(gridHelper);
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    onWindowResize() {
        const container = document.getElementById('canvas-container');
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }

    createSphere(color, radius = 0.4) {
        const geometry = new THREE.SphereGeometry(radius, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });
        return new THREE.Mesh(geometry, material);
    }

    createBox(color, size = 0.8) {
        const geometry = new THREE.BoxGeometry(size, size, size);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            shininess: 100,
            transparent: true,
            opacity: 0.9
        });
        const box = new THREE.Mesh(geometry, material);
        
        // Add edges
        const edges = new THREE.EdgesGeometry(geometry);
        const line = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.5, transparent: true })
        );
        box.add(line);
        
        return box;
    }

    createRoundedBox(color, width = 1.5, height = 1.2) {
        const geometry = new THREE.BoxGeometry(width, height, 0.3, 10, 10, 1);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.4,
            shininess: 100,
            transparent: true,
            opacity: 0.95
        });
        const box = new THREE.Mesh(geometry, material);
        
        // Add edges for definition
        const edges = new THREE.EdgesGeometry(geometry);
        const line = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.6, transparent: true })
        );
        box.add(line);
        
        return box;
    }

    createLabel(text, color = 0xffffff, size = 1.5) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 256;
        
        // Add background for better readability
        context.fillStyle = 'rgba(0, 0, 0, 0.85)';
        context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
        context.fill();
        
        // Add border
        context.strokeStyle = color === 0xffffff ? '#a78bfa' : `#${color.toString(16).padStart(6, '0')}`;
        context.lineWidth = 4;
        context.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 15);
        context.stroke();
        
        // Draw text
        context.font = 'Bold 60px Arial';
        context.fillStyle = '#ffffff';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Handle multi-line text
        const lines = text.split('\n');
        const lineHeight = 70;
        const startY = (canvas.height - (lines.length - 1) * lineHeight) / 2;
        
        lines.forEach((line, i) => {
            context.fillText(line, canvas.width / 2, startY + i * lineHeight);
        });
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(size * 2, size, 1);
        
        return sprite;
    }

    createArrowConnection(from, to, color, thickness = 0.08) {
        const direction = new THREE.Vector3().subVectors(to, from);
        const length = direction.length();
        const arrowLength = 0.6;
        const shaftLength = length - arrowLength;
        
        // Create cylinder for arrow shaft
        const shaftGeometry = new THREE.CylinderGeometry(thickness, thickness, shaftLength, 8);
        const material = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.75,
            shininess: 100
        });
        const shaft = new THREE.Mesh(shaftGeometry, material);
        
        // Position shaft
        const midPoint = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
        const shaftOffset = (arrowLength / 2) * (direction.normalize());
        shaft.position.copy(midPoint.sub(shaftOffset));
        
        // Rotate shaft to point from 'from' to 'to'
        shaft.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        // Create cone for arrowhead
        const coneGeometry = new THREE.ConeGeometry(thickness * 3, arrowLength, 8);
        const cone = new THREE.Mesh(coneGeometry, material);
        
        // Position cone at the end
        const coneOffset = direction.clone().normalize().multiplyScalar(shaftLength / 2 + arrowLength / 2);
        cone.position.copy(shaft.position).add(coneOffset);
        
        // Rotate cone
        cone.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        this.scene.add(shaft);
        this.scene.add(cone);
        
        return { shaft, cone };
    }

    setupSystem() {
        this.clearScene();
        this.currentStep = 1;
        this.updateStepIndicator('Setting up Hybrid Recommendation System...');
        
        // Show formula
        document.getElementById('formula-overlay').classList.add('show');
        
        // Left side: INPUT users (larger, more prominent)
        const cfInputUser = this.createSphere(0xff9966, 0.6);
        cfInputUser.position.set(-10, 4, 0);
        this.scene.add(cfInputUser);
        const cfInputLabel = this.createLabel('User Input\n(Top Path)', 0xff9966, 1.8);
        cfInputLabel.position.set(-10, 5.5, 0);
        this.scene.add(cfInputLabel);
        
        const contentInputUser = this.createSphere(0xff9966, 0.6);
        contentInputUser.position.set(-10, -2, 0);
        this.scene.add(contentInputUser);
        const contentInputLabel = this.createLabel('User Input\n(Bottom Path)', 0xff9966, 1.8);
        contentInputLabel.position.set(-10, -0.3, 0);
        this.scene.add(contentInputLabel);
        
        this.targetUser = { cfInput: cfInputUser, contentInput: contentInputUser };
        
        // Middle-left: Processing boxes
        const cfBox = this.createRoundedBox(0x10b981, 2.5, 1.5);
        cfBox.position.set(-3.5, 4, 0);
        this.scene.add(cfBox);
        const cfLabel = this.createLabel('Collaborative\nFiltering', 0x10b981, 2);
        cfLabel.position.set(-3.5, 4, 0.2);
        this.scene.add(cfLabel);
        
        const contentBox = this.createRoundedBox(0x8b5cf6, 2.5, 1.5);
        contentBox.position.set(-3.5, -2, 0);
        this.scene.add(contentBox);
        const contentLabel = this.createLabel('Content-Based\nFiltering', 0x8b5cf6, 2);
        contentLabel.position.set(-3.5, -2, 0.2);
        this.scene.add(contentLabel);
        
        this.users.push({ cf: cfBox, content: contentBox });
        
        // Center: Combiner
        const combinerBox = this.createRoundedBox(0xec4899, 2.8, 2);
        combinerBox.position.set(4, 1, 0);
        this.scene.add(combinerBox);
        const combinerLabel = this.createLabel('Hybrid\nCombiner\n(α=0.6)', 0xec4899, 2.2);
        combinerLabel.position.set(4, 1, 0.2);
        this.scene.add(combinerLabel);
        
        this.combiner = combinerBox;
        
        // Right side: Final result
        const hybridResult = this.createSphere(0x3b82f6, 0.8);
        hybridResult.position.set(10, 1, 0);
        this.scene.add(hybridResult);
        const hybridLabel = this.createLabel('Final\nRecommendations', 0x3b82f6, 2);
        hybridLabel.position.set(10, 2.8, 0);
        this.scene.add(hybridLabel);
        
        this.hybridResult = hybridResult;
        
        // Add initial connection arrows (faded)
        const arrow1 = this.createArrowConnection(
            cfInputUser.position,
            cfBox.position,
            0x666666,
            0.04
        );
        
        const arrow2 = this.createArrowConnection(
            contentInputUser.position,
            contentBox.position,
            0x666666,
            0.04
        );
        
        // Add decorative elements showing data sources
        // Top: Similar users for CF
        const userGroup = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const user = this.createSphere(0x3b82f6, 0.25);
            user.position.set(-12, 2 + i * 1, -2 + Math.sin(i) * 0.5);
            userGroup.add(user);
        }
        this.scene.add(userGroup);
        
        const userGroupLabel = this.createLabel('Similar\nUsers', 0x3b82f6, 1.2);
        userGroupLabel.position.set(-12, 6, 0);
        this.scene.add(userGroupLabel);
        
        // Bottom: Item features for Content-Based
        const itemGroup = new THREE.Group();
        for (let i = 0; i < 4; i++) {
            const item = this.createBox(0x10b981, 0.45);
            item.position.set(-12, -5 + i * 1, -2 + Math.cos(i) * 0.5);
            itemGroup.add(item);
        }
        this.scene.add(itemGroup);
        
        const itemGroupLabel = this.createLabel('Item\nFeatures', 0x10b981, 1.2);
        itemGroupLabel.position.set(-12, -1.5, 0);
        this.scene.add(itemGroupLabel);
        
        setTimeout(() => {
            this.updateStepIndicator('✅ System ready! Follow steps ① → ② → ③ → ④ or run Complete Demo');
            this.updateResult(
                '<strong>Pipeline Created:</strong><br>' +
                '📊 Two parallel paths process user data<br>' +
                '🔀 Combiner merges results using weighted formula<br>' +
                '✨ Final hybrid recommendations combine best of both!'
            );
        }, 800);
    }

    runCollaborativeFiltering() {
        if (this.currentStep < 1) {
            alert('Please setup the system first!');
            return;
        }
        
        this.currentStep = 2;
        this.updateStepIndicator('① Running Collaborative Filtering algorithm...');
        this.updateResult('🔍 Analyzing similar users and their preferences...', true);
        
        // Clear previous CF connections
        this.clearConnections(this.cfConnections);
        
        // Animate CF box
        const cfBox = this.users[0].cf;
        const originalColor = cfBox.material.color.clone();
        let pulseCount = 0;
        const pulseInterval = setInterval(() => {
            pulseCount++;
            const intensity = Math.sin(pulseCount * 0.3) * 0.3 + 0.7;
            cfBox.material.emissiveIntensity = intensity;
            if (pulseCount > 15) {
                clearInterval(pulseInterval);
                cfBox.material.emissiveIntensity = 0.3;
            }
        }, 100);
        
        // Simulate CF calculation
        setTimeout(() => {
            this.cfScore = 0.75 + Math.random() * 0.2;
            document.getElementById('cf-score').textContent = this.cfScore.toFixed(2);
            
            // Create glowing connection from CF box to Combiner
            const connection = this.createArrowConnection(
                cfBox.position,
                this.combiner.position,
                0xf59e0b,
                0.12
            );
            this.cfConnections.push(connection);
            
            // Add flowing particles effect
            this.createFlowingParticles(cfBox.position, this.combiner.position, 0xf59e0b);
            
            this.updateStepIndicator('✅ Step ① Complete: Collaborative Filtering done!');
            this.updateResult(
                `<strong>📊 CF Analysis Complete:</strong><br>` +
                `Score: <span style="color: #f59e0b; font-size: 1.3em; font-weight: bold;">${this.cfScore.toFixed(2)}</span><br>` +
                `✓ Found patterns from similar users<br>` +
                `✓ Calculated collaborative scores<br>` +
                `→ Sending to Combiner...`
            );
        }, 1500);
    }

    runContentBased() {
        if (this.currentStep < 1) {
            alert('Please setup the system first!');
            return;
        }
        
        this.currentStep = 3;
        this.updateStepIndicator('② Running Content-Based algorithm...');
        this.updateResult('🎯 Analyzing item features and matching user profile...', true);
        
        // Clear previous content connections
        this.clearConnections(this.contentConnections);
        
        // Animate Content box
        const contentBox = this.users[0].content;
        let pulseCount = 0;
        const pulseInterval = setInterval(() => {
            pulseCount++;
            const intensity = Math.sin(pulseCount * 0.3) * 0.3 + 0.7;
            contentBox.material.emissiveIntensity = intensity;
            if (pulseCount > 15) {
                clearInterval(pulseInterval);
                contentBox.material.emissiveIntensity = 0.3;
            }
        }, 100);
        
        // Simulate content-based calculation
        setTimeout(() => {
            this.contentScore = 0.70 + Math.random() * 0.25;
            document.getElementById('content-score').textContent = this.contentScore.toFixed(2);
            
            // Create glowing connection from Content box to Combiner
            const connection = this.createArrowConnection(
                contentBox.position,
                this.combiner.position,
                0x8b5cf6,
                0.12
            );
            this.contentConnections.push(connection);
            
            // Add flowing particles effect
            this.createFlowingParticles(contentBox.position, this.combiner.position, 0x8b5cf6);
            
            this.updateStepIndicator('✅ Step ② Complete: Content-Based filtering done!');
            this.updateResult(
                `<strong>🎯 Content Analysis Complete:</strong><br>` +
                `Score: <span style="color: #8b5cf6; font-size: 1.3em; font-weight: bold;">${this.contentScore.toFixed(2)}</span><br>` +
                `✓ Analyzed item features<br>` +
                `✓ Matched with user profile<br>` +
                `→ Sending to Combiner...`
            );
        }, 1500);
    }

    combineResults() {
        if (this.currentStep < 2 || this.cfScore === 0 || this.contentScore === 0) {
            alert('Please run both CF and Content-Based algorithms first!');
            return;
        }
        
        this.currentStep = 4;
        this.updateStepIndicator('③ Combining results using weighted formula...');
        this.updateResult('🔀 Applying: Hybrid = 0.6 × CF + 0.4 × Content...', true);
        
        // Animate combiner with intense pulsing
        const originalScale = this.combiner.scale.clone();
        let animationCount = 0;
        const scaleInterval = setInterval(() => {
            animationCount++;
            const scale = 1 + Math.sin(animationCount * 0.2) * 0.15;
            this.combiner.scale.set(scale, scale, 1);
            this.combiner.material.emissiveIntensity = 0.3 + Math.sin(animationCount * 0.2) * 0.3;
            
            if (animationCount > 30) {
                clearInterval(scaleInterval);
                this.combiner.scale.copy(originalScale);
                this.combiner.material.emissiveIntensity = 0.4;
            }
        }, 50);
        
        setTimeout(() => {
            // Calculate hybrid score
            const hybridScore = this.alpha * this.cfScore + (1 - this.alpha) * this.contentScore;
            document.getElementById('hybrid-score').textContent = hybridScore.toFixed(2);
            
            this.updateStepIndicator('✅ Step ③ Complete: Results combined!');
            this.updateResult(
                `<strong>🔀 Hybrid Calculation:</strong><br>` +
                `<div style="background: rgba(236, 72, 153, 0.2); padding: 10px; border-radius: 6px; margin: 10px 0;">` +
                `Hybrid = <span style="color: #60a5fa;">0.6</span> × <span style="color: #f59e0b;">${this.cfScore.toFixed(2)}</span> + ` +
                `<span style="color: #60a5fa;">0.4</span> × <span style="color: #8b5cf6;">${this.contentScore.toFixed(2)}</span><br>` +
                `Hybrid = <span style="color: #ec4899; font-size: 1.4em; font-weight: bold;">${hybridScore.toFixed(2)}</span>` +
                `</div>` +
                `✓ Weighted combination complete!<br>` +
                `→ Ready for final recommendations`
            );
        }, 2000);
    }

    showFinalHybrid() {
        if (this.currentStep < 4) {
            alert('Please combine the results first!');
            return;
        }
        
        this.currentStep = 5;
        this.updateStepIndicator('④ Generating final hybrid recommendations...');
        this.updateResult('✨ Creating unified recommendation list from hybrid scores...', true);
        
        // Clear previous hybrid connections
        this.clearConnections(this.hybridConnections);
        
        setTimeout(() => {
            // Create thick, glowing connection from Combiner to Hybrid result
            const connection = this.createArrowConnection(
                this.combiner.position,
                this.hybridResult.position,
                0xec4899,
                0.15
            );
            this.hybridConnections.push(connection);
            
            // Add flowing particles
            this.createFlowingParticles(this.combiner.position, this.hybridResult.position, 0xec4899);
            
            // Dramatic pulsing animation for final result
            const originalScale = this.hybridResult.scale.clone();
            let pulseTime = 0;
            const pulseInterval = setInterval(() => {
                pulseTime += 0.15;
                const scale = 1 + Math.sin(pulseTime) * 0.2;
                this.hybridResult.scale.set(scale, scale, scale);
                this.hybridResult.material.emissiveIntensity = 0.3 + Math.sin(pulseTime * 2) * 0.3;
            }, 50);
            
            setTimeout(() => {
                clearInterval(pulseInterval);
                this.hybridResult.scale.copy(originalScale);
                this.hybridResult.material.emissiveIntensity = 0.3;
                
                const recommendCount = Math.floor(8 + Math.random() * 7);
                const hybridScore = this.alpha * this.cfScore + (1 - this.alpha) * this.contentScore;
                document.getElementById('recommend-count').textContent = recommendCount;
                
                this.updateStepIndicator('✅ Complete! Hybrid recommendations generated successfully! 🎉');
                this.updateResult(
                    `<strong style="font-size: 1.2em;">✨ HYBRID RECOMMENDATIONS READY!</strong><br><br>` +
                    `<div style="background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(236, 72, 153, 0.2)); padding: 15px; border-radius: 8px; border-left: 4px solid #ec4899;">` +
                    `<strong>📊 Final Results:</strong><br>` +
                    `• Generated: <span style="color: #3b82f6; font-size: 1.3em; font-weight: bold;">${recommendCount}</span> recommendations<br>` +
                    `• Hybrid Score: <span style="color: #ec4899; font-size: 1.3em; font-weight: bold;">${hybridScore.toFixed(2)}</span><br>` +
                    `• CF Weight: 60% | Content Weight: 40%<br><br>` +
                    `<strong>✅ Advantages Achieved:</strong><br>` +
                    `🎯 Better accuracy than single method<br>` +
                    `🌈 More diverse recommendations<br>` +
                    `👤 Highly personalized results<br>` +
                    `⚡ Optimized for performance<br>` +
                    `</div>`
                );
            }, 2500);
        }, 800);
    }
    
    createFlowingParticles(from, to, color) {
        // Create small particles that flow along the arrow path
        const particleCount = 5;
        const particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.createSphere(color, 0.1);
            particle.position.copy(from);
            this.scene.add(particle);
            particles.push({
                mesh: particle,
                progress: i / particleCount
            });
        }
        
        const direction = new THREE.Vector3().subVectors(to, from);
        let animationFrame = 0;
        
        const animateParticles = () => {
            animationFrame++;
            let allComplete = true;
            
            particles.forEach(p => {
                p.progress += 0.015;
                if (p.progress <= 1) {
                    allComplete = false;
                    const pos = new THREE.Vector3().copy(from).add(
                        direction.clone().multiplyScalar(p.progress)
                    );
                    p.mesh.position.copy(pos);
                    
                    // Fade out near the end
                    p.mesh.material.opacity = p.progress > 0.8 ? (1 - p.progress) * 5 : 0.9;
                } else {
                    p.mesh.visible = false;
                }
            });
            
            if (!allComplete && animationFrame < 200) {
                requestAnimationFrame(animateParticles);
            } else {
                // Clean up particles
                particles.forEach(p => this.scene.remove(p.mesh));
            }
        };
        
        animateParticles();
    }

    async completeDemo() {
        this.setupSystem();
        await this.delay(1500);
        
        this.runCollaborativeFiltering();
        await this.delay(2000);
        
        this.runContentBased();
        await this.delay(2000);
        
        this.combineResults();
        await this.delay(2500);
        
        this.showFinalHybrid();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    clearConnections(connectionArray) {
        connectionArray.forEach(conn => {
            if (conn.shaft) this.scene.remove(conn.shaft);
            if (conn.cone) this.scene.remove(conn.cone);
        });
        connectionArray.length = 0;
    }

    clearScene() {
        // Remove all objects except lights and grid
        const objectsToRemove = [];
        this.scene.traverse((object) => {
            if (object.type === 'Mesh' || object.type === 'Sprite' || object.type === 'LineSegments') {
                if (object.parent === this.scene) {
                    objectsToRemove.push(object);
                }
            }
        });
        
        objectsToRemove.forEach(obj => {
            this.scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(mat => mat.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        });
        
        this.users = [];
        this.items = [];
        this.targetUser = null;
        this.combiner = null;
        this.hybridResult = null;
        this.cfConnections = [];
        this.contentConnections = [];
        this.hybridConnections = [];
        this.currentStep = 0;
        
        // Reset scores
        this.cfScore = 0;
        this.contentScore = 0;
        document.getElementById('cf-score').textContent = '0.0';
        document.getElementById('content-score').textContent = '0.0';
        document.getElementById('hybrid-score').textContent = '0.0';
        document.getElementById('recommend-count').textContent = '0';
    }

    reset() {
        this.clearScene();
        document.getElementById('formula-overlay').classList.remove('show');
        this.updateStepIndicator('🚀 Click "Setup System" to begin the hybrid recommendation demo');
        this.updateResult('');
    }

    updateStepIndicator(message) {
        const indicator = document.getElementById('step-indicator');
        indicator.textContent = message;
    }

    updateResult(message, calculating = false) {
        const resultDiv = document.getElementById('result-display');
        resultDiv.innerHTML = message;
        resultDiv.classList.remove('fade-in', 'calculating');
        
        if (calculating) {
            resultDiv.classList.add('calculating');
        }
        
        void resultDiv.offsetWidth; // Force reflow
        resultDiv.classList.add('fade-in');
    }

    setupEventListeners() {
        document.getElementById('setup-btn').addEventListener('click', () => this.setupSystem());
        document.getElementById('cf-btn').addEventListener('click', () => this.runCollaborativeFiltering());
        document.getElementById('content-btn').addEventListener('click', () => this.runContentBased());
        document.getElementById('combine-btn').addEventListener('click', () => this.combineResults());
        document.getElementById('final-btn').addEventListener('click', () => this.showFinalHybrid());
        document.getElementById('complete-btn').addEventListener('click', () => this.completeDemo());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Rotate decorative users and items slowly
        this.scene.traverse((object) => {
            if (object.type === 'Mesh' && object.geometry.type === 'SphereGeometry') {
                object.rotation.y += 0.005;
            }
            if (object.type === 'Mesh' && object.geometry.type === 'BoxGeometry') {
                object.rotation.y += 0.003;
                object.rotation.x += 0.002;
            }
        });
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the demo
const demo = new HybridRecommendationDemo();
