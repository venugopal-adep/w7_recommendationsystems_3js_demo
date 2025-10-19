// Matrix Factorization (SVD) Interactive 3D Demo
class MatrixFactorizationDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.matrices = {
            A: null,
            U: null,
            Sigma: null,
            VT: null,
            reconstructed: null
        };
        this.currentStep = 0;
        this.animationId = null;
        this.annotations = [];
        this.arrows = [];
        
        // Sample user-movie rating matrix (5x4)
        this.originalMatrix = [
            [5, 3, 0, 1],
            [4, 0, 0, 1],
            [1, 1, 0, 5],
            [1, 0, 0, 4],
            [0, 1, 5, 4]
        ];
        
        this.init();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        const container = document.getElementById('canvas-container');
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 30, 120);

        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            50,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(30, 20, 30);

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
        this.controls.maxDistance = 60;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight1 = new THREE.DirectionalLight(0xa78bfa, 1);
        directionalLight1.position.set(15, 20, 15);
        this.scene.add(directionalLight1);

        const directionalLight2 = new THREE.DirectionalLight(0x10b981, 0.5);
        directionalLight2.position.set(-15, 10, -15);
        this.scene.add(directionalLight2);

        const pointLight = new THREE.PointLight(0xffffff, 1, 60);
        pointLight.position.set(0, 20, 0);
        this.scene.add(pointLight);

        // Grid
        const gridHelper = new THREE.GridHelper(50, 25, 0x667eea, 0x444466);
        gridHelper.position.y = -8;
        this.scene.add(gridHelper);

        // Particles
        this.createParticleBackground();

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    createParticleBackground() {
        const particlesGeometry = new THREE.BufferGeometry();
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 100;
            positions[i + 1] = (Math.random() - 0.5) * 100;
            positions[i + 2] = (Math.random() - 0.5) * 100;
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

    createMatrix3D(data, color, position, label) {
        const rows = data.length;
        const cols = data[0].length;
        const group = new THREE.Group();
        
        const cellSize = 1.5;
        const cellGap = 0.3;
        const totalWidth = cols * (cellSize + cellGap);
        const totalHeight = rows * (cellSize + cellGap);
        
        // Create cells
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const value = data[i][j];
                const x = j * (cellSize + cellGap) - totalWidth / 2 + cellSize / 2;
                const y = -i * (cellSize + cellGap) + totalHeight / 2 - cellSize / 2;
                
                // Cell cube
                const geometry = new THREE.BoxGeometry(cellSize, cellSize, cellSize);
                const brightness = Math.abs(value) / 5; // Normalize
                const cellColor = new THREE.Color(color).multiplyScalar(0.3 + brightness * 0.7);
                
                const material = new THREE.MeshPhongMaterial({
                    color: cellColor,
                    emissive: cellColor,
                    emissiveIntensity: 0.3,
                    transparent: true,
                    opacity: 0.9
                });
                
                const cube = new THREE.Mesh(geometry, material);
                cube.position.set(x, y, 0);
                
                // Add edges
                const edges = new THREE.EdgesGeometry(geometry);
                const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
                const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
                cube.add(edgeMesh);
                
                // Add value label
                if (value !== 0) {
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.width = 128;
                    canvas.height = 128;
                    
                    context.fillStyle = 'white';
                    context.font = 'Bold 60px Arial';
                    context.textAlign = 'center';
                    context.textBaseline = 'middle';
                    context.fillText(value.toFixed(1), 64, 64);
                    
                    const texture = new THREE.CanvasTexture(canvas);
                    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
                    const sprite = new THREE.Sprite(spriteMaterial);
                    sprite.position.z = 0.8;
                    sprite.scale.set(1, 1, 1);
                    cube.add(sprite);
                }
                
                cube.userData.value = value;
                cube.userData.row = i;
                cube.userData.col = j;
                group.add(cube);
            }
        }
        
        // Add matrix label
        const labelSprite = this.createTextLabel(label, new THREE.Vector3(0, totalHeight / 2 + 2, 0), 0xffffff);
        group.add(labelSprite);
        
        // Add dimension label
        const dimLabel = this.createTextLabel(`${rows}×${cols}`, new THREE.Vector3(0, -totalHeight / 2 - 2, 0), 0xaaaaaa);
        dimLabel.scale.set(2, 0.5, 1);
        group.add(dimLabel);
        
        group.position.copy(position);
        group.userData.isMatrix = true;
        group.userData.label = label;
        
        this.scene.add(group);
        return group;
    }

    createTextLabel(text, position, color = 0xffffff, scale = { x: 4, y: 1, z: 1 }) {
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
        sprite.scale.set(scale.x, scale.y, scale.z);
        
        return sprite;
    }

    createAnnotation(text, position, color = 0xffd700, fontSize = 40, maxWidth = 600) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 1024;
        canvas.height = 256;
        
        // Background with glow
        context.fillStyle = 'rgba(0, 0, 0, 0.85)';
        context.shadowColor = '#' + color.toString(16).padStart(6, '0');
        context.shadowBlur = 20;
        context.fillRect(10, 10, canvas.width - 20, canvas.height - 20);
        context.shadowBlur = 0;
        
        // Border
        context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
        context.lineWidth = 4;
        context.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
        
        // Text
        context.font = `Bold ${fontSize}px Arial`;
        context.fillStyle = '#' + color.toString(16).padStart(6, '0');
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Word wrap
        const words = text.split(' ');
        let lines = [];
        let currentLine = '';
        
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
        sprite.scale.set(8, 2, 1);
        sprite.userData.isAnnotation = true;
        
        this.scene.add(sprite);
        this.annotations.push(sprite);
        
        // Fade in
        this.fadeIn(sprite, 1.0, 800);
        
        return sprite;
    }

    createArrow(start, end, color = 0xffd700, label = '') {
        const direction = new THREE.Vector3().subVectors(end, start);
        const length = direction.length();
        const arrowHelper = new THREE.ArrowHelper(
            direction.normalize(),
            start,
            length,
            color,
            length * 0.2,
            length * 0.15
        );
        
        arrowHelper.userData.isArrow = true;
        this.scene.add(arrowHelper);
        this.arrows.push(arrowHelper);
        
        // Add label if provided
        if (label) {
            const midPoint = new THREE.Vector3().lerpVectors(start, end, 0.5);
            midPoint.y += 1;
            const labelSprite = this.createTextLabel(label, midPoint, color, { x: 3, y: 0.8, z: 1 });
            labelSprite.userData.isArrow = true;
            this.arrows.push(labelSprite);
        }
        
        return arrowHelper;
    }

    clearAnnotations() {
        this.annotations.forEach(annotation => {
            this.scene.remove(annotation);
        });
        this.annotations = [];
        
        this.arrows.forEach(arrow => {
            this.scene.remove(arrow);
        });
        this.arrows = [];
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

    createOperatorSymbol(symbol, position) {
        const sprite = this.createTextLabel(symbol, position, 0xffffff);
        sprite.scale.set(2, 2, 1);
        this.scene.add(sprite);
        return sprite;
    }

    showOriginalMatrix() {
        if (this.currentStep >= 1) return;
        
        this.clearAnnotations();
        this.updateStepIndicator('📊 Step 1: Original sparse user-movie rating matrix (5×4)');
        this.updateMatrixPreview(this.originalMatrix, 'Original Matrix A');
        
        // Create original matrix
        this.matrices.A = this.createMatrix3D(
            this.originalMatrix,
            0xef4444,
            new THREE.Vector3(0, 2, 0),
            'A (Original)'
        );
        
        // Animate entrance
        this.matrices.A.scale.set(0, 0, 0);
        this.animateScale(this.matrices.A, new THREE.Vector3(1, 1, 1), 800);
        
        // Count sparse cells
        let emptyCount = 0;
        let totalCount = 0;
        this.originalMatrix.forEach(row => {
            row.forEach(val => {
                if (val === 0) emptyCount++;
                totalCount++;
            });
        });
        
        const sparsity = ((emptyCount / totalCount) * 100).toFixed(0);
        
        setTimeout(() => {
            // Add annotations
            this.createAnnotation(
                '5 Users × 4 Movies Rating Matrix',
                new THREE.Vector3(0, 8, 0),
                0xef4444,
                45
            );
            
            this.createAnnotation(
                `Missing ${emptyCount} ratings! (shown as 0)`,
                new THREE.Vector3(0, -4, 0),
                0xff6b6b,
                40
            );
            
            // Highlight a missing value
            this.createArrow(
                new THREE.Vector3(2, 0, 2),
                new THREE.Vector3(1, 1, 2),
                0xffff00,
                'Missing!'
            );
            
            const result = document.getElementById('result-display');
            result.className = 'fade-in';
            result.innerHTML = `
                <div>
                    📊 <strong>Original Matrix Created</strong><br>
                    Sparsity: ${sparsity}% empty cells (${emptyCount}/${totalCount})<br>
                    Challenge: How to predict missing values?
                </div>
            `;
        }, 1000);
        
        this.currentStep = 1;
    }

    decompose() {
        if (this.currentStep < 1) {
            document.getElementById('result-display').textContent = '⚠️ Please show original matrix first!';
            return;
        }
        if (this.currentStep >= 2) return;
        
        this.clearAnnotations();
        this.updateStepIndicator('⚡ Step 2: Decomposing A into U, Σ, and V^T...');
        const result = document.getElementById('result-display');
        result.className = 'calculating';
        result.textContent = 'Applying Singular Value Decomposition...';
        
        // Add decomposition annotation
        setTimeout(() => {
            this.createAnnotation(
                'Applying SVD: Finding hidden patterns...',
                new THREE.Vector3(0, 8, 0),
                0xa78bfa,
                45
            );
        }, 200);
        
        // Perform SVD (simplified for demonstration)
        const k = 2; // number of latent features
        
        // Simplified U matrix (5x2)
        const U = [
            [0.58, 0.21],
            [0.52, 0.19],
            [0.30, -0.81],
            [0.28, -0.42],
            [0.45, 0.32]
        ];
        
        // Sigma matrix (2x2 diagonal)
        const Sigma = [
            [9.64, 0],
            [0, 5.29]
        ];
        
        // V^T matrix (2x4)
        const VT = [
            [0.51, 0.28, 0.19, 0.78],
            [0.09, 0.64, -0.56, -0.51]
        ];
        
        setTimeout(() => {
            // Flash effect on original matrix
            this.flashMatrix(this.matrices.A);
            
            setTimeout(() => {
                this.clearAnnotations();
                
                // Add splitting animation annotation
                this.createAnnotation(
                    'Splitting into 3 factor matrices...',
                    new THREE.Vector3(0, 8, 0),
                    0xffd700,
                    45
                );
                
                // Move original matrix to the left
                this.animatePosition(this.matrices.A, new THREE.Vector3(-20, 2, 0), 1000);
                
                result.className = 'fade-in';
                result.innerHTML = `
                    <div>
                        ⚡ <strong>SVD Complete!</strong><br>
                        Matrix decomposed into 3 components<br>
                        k = ${k} latent features identified
                    </div>
                `;
                
                this.updateStepIndicator('✅ Decomposition complete! Click "Show U, Σ, V^T" to see the factors.');
                this.currentStep = 2;
            }, 1000);
        }, 1500);
    }

    showFactorMatrices() {
        if (this.currentStep < 2) {
            document.getElementById('result-display').textContent = '⚠️ Please decompose matrix first!';
            return;
        }
        if (this.currentStep >= 3) return;
        
        this.clearAnnotations();
        this.updateStepIndicator('🔍 Step 3: Showing factor matrices U, Σ, V^T');
        
        const U = [
            [0.58, 0.21],
            [0.52, 0.19],
            [0.30, -0.81],
            [0.28, -0.42],
            [0.45, 0.32]
        ];
        
        const Sigma = [
            [9.64, 0],
            [0, 5.29]
        ];
        
        const VT = [
            [0.51, 0.28, 0.19, 0.78],
            [0.09, 0.64, -0.56, -0.51]
        ];
        
        // Create U matrix
        setTimeout(() => {
            this.matrices.U = this.createMatrix3D(U, 0x3b82f6, new THREE.Vector3(-8, 2, 0), 'U');
            this.matrices.U.scale.set(0, 0, 0);
            this.animateScale(this.matrices.U, new THREE.Vector3(1, 1, 1), 600);
            this.updateMatrixPreview(U, 'U Matrix (User-Latent Features)');
            
            // Add annotation for U
            setTimeout(() => {
                this.createAnnotation(
                    'U: User preferences in 2 hidden features',
                    new THREE.Vector3(-8, 8, 0),
                    0x3b82f6,
                    38
                );
            }, 700);
        }, 300);
        
        // Create Sigma matrix
        setTimeout(() => {
            this.matrices.Sigma = this.createMatrix3D(Sigma, 0xf59e0b, new THREE.Vector3(0, 2, 0), 'Σ');
            this.matrices.Sigma.scale.set(0, 0, 0);
            this.animateScale(this.matrices.Sigma, new THREE.Vector3(1, 1, 1), 600);
            
            // Add multiplication symbols
            this.createOperatorSymbol('×', new THREE.Vector3(-4, 2, 0));
            this.createOperatorSymbol('×', new THREE.Vector3(4, 2, 0));
            
            // Add annotation for Sigma
            setTimeout(() => {
                this.createAnnotation(
                    'Σ: Feature importance weights',
                    new THREE.Vector3(0, 8, 0),
                    0xf59e0b,
                    38
                );
            }, 700);
        }, 800);
        
        // Create V^T matrix
        setTimeout(() => {
            this.matrices.VT = this.createMatrix3D(VT, 0x10b981, new THREE.Vector3(8, 2, 0), 'V^T');
            this.matrices.VT.scale.set(0, 0, 0);
            this.animateScale(this.matrices.VT, new THREE.Vector3(1, 1, 1), 600);
            
            // Add annotation for VT
            setTimeout(() => {
                this.createAnnotation(
                    'V^T: Movie characteristics in 2 features',
                    new THREE.Vector3(8, 8, 0),
                    0x10b981,
                    38
                );
            }, 700);
        }, 1300);
        
        setTimeout(() => {
            // Add equation annotation
            this.createAnnotation(
                'A = U × Σ × V^T',
                new THREE.Vector3(0, -6, 0),
                0xffd700,
                50
            );
            
            // Add dimension reduction note
            this.createAnnotation(
                'Dimension Reduction: 20 values → 24 values (more compact!)',
                new THREE.Vector3(0, -8, 0),
                0xa78bfa,
                35
            );
            
            const result = document.getElementById('result-display');
            result.className = 'fade-in';
            result.innerHTML = `
                <div>
                    🔍 <strong>Factor Matrices Displayed!</strong><br>
                    <strong>U</strong>: User preferences (5×2)<br>
                    <strong>Σ</strong>: Feature importance (2×2)<br>
                    <strong>V^T</strong>: Movie characteristics (2×4)
                </div>
            `;
            this.updateStepIndicator('✨ All factors shown! Notice how dimensions are reduced (k=2)');
            this.currentStep = 3;
        }, 2500);
    }

    reconstruct() {
        if (this.currentStep < 3) {
            document.getElementById('result-display').textContent = '⚠️ Please show factor matrices first!';
            return;
        }
        if (this.currentStep >= 4) return;
        
        this.clearAnnotations();
        this.updateStepIndicator('🔄 Step 4: Reconstructing matrix by multiplying U × Σ × V^T');
        const result = document.getElementById('result-display');
        result.className = 'calculating';
        result.textContent = 'Multiplying matrices...';
        
        // Add reconstruction annotation
        setTimeout(() => {
            this.createAnnotation(
                'Multiplying: U × Σ × V^T...',
                new THREE.Vector3(0, 8, 0),
                0xa78bfa,
                45
            );
        }, 200);
        
        // Reconstructed matrix (approximate)
        const reconstructed = [
            [4.9, 2.8, 0.3, 1.2],
            [4.3, 2.5, 0.2, 1.0],
            [1.2, 1.1, 4.8, 4.7],
            [0.9, 0.8, 3.9, 3.8],
            [0.5, 1.2, 4.9, 4.2]
        ];
        
        setTimeout(() => {
            // Flash the factor matrices
            this.flashMatrix(this.matrices.U);
            setTimeout(() => this.flashMatrix(this.matrices.Sigma), 200);
            setTimeout(() => this.flashMatrix(this.matrices.VT), 400);
            
            // Add flowing arrows
            setTimeout(() => {
                this.createArrow(
                    new THREE.Vector3(-6, 2, 0),
                    new THREE.Vector3(-2, -1, 0),
                    0x3b82f6,
                    ''
                );
                
                this.createArrow(
                    new THREE.Vector3(0, 2, 0),
                    new THREE.Vector3(0, -1, 0),
                    0xf59e0b,
                    ''
                );
                
                this.createArrow(
                    new THREE.Vector3(6, 2, 0),
                    new THREE.Vector3(2, -1, 0),
                    0x10b981,
                    ''
                );
            }, 600);
            
            setTimeout(() => {
                this.clearAnnotations();
                
                // Fade out factor matrices
                this.animateOpacity(this.matrices.U, 0.2, 800);
                this.animateOpacity(this.matrices.Sigma, 0.2, 800);
                this.animateOpacity(this.matrices.VT, 0.2, 800);
                
                // Create reconstructed matrix
                this.matrices.reconstructed = this.createMatrix3D(
                    reconstructed,
                    0xa78bfa,
                    new THREE.Vector3(0, -6, 0),
                    "Reconstructed A'"
                );
                this.matrices.reconstructed.scale.set(0, 0, 0);
                this.animateScale(this.matrices.reconstructed, new THREE.Vector3(1, 1, 1), 800);
                
                // Add equals sign
                this.createOperatorSymbol('≈', new THREE.Vector3(0, -2, 0));
                
                this.updateMatrixPreview(reconstructed, 'Reconstructed Matrix A\'');
                
                setTimeout(() => {
                    // Add final annotations
                    this.createAnnotation(
                        '✨ Missing values now predicted!',
                        new THREE.Vector3(0, -10, 0),
                        0x10b981,
                        45
                    );
                    
                    // Highlight a filled value
                    this.createArrow(
                        new THREE.Vector3(2, -8, 2),
                        new THREE.Vector3(0, -7, 2),
                        0xffd700,
                        'Was 0 → Now 2.5!'
                    );
                    
                    result.className = 'fade-in';
                    result.innerHTML = `
                        <div>
                            🔄 <strong>Reconstruction Complete!</strong><br>
                            Missing values filled in!<br>
                            Example: A[1,1] was 0, now predicted as 2.5<br>
                            🎯 Can now recommend movies!
                        </div>
                    `;
                    this.updateStepIndicator('🎉 Success! Matrix reconstructed with predicted ratings for missing values!');
                    this.currentStep = 4;
                }, 1000);
            }, 1000);
        }, 1500);
    }

    playFullAnimation() {
        this.reset();
        
        setTimeout(() => {
            this.showOriginalMatrix();
            setTimeout(() => {
                this.decompose();
                setTimeout(() => {
                    this.showFactorMatrices();
                    setTimeout(() => {
                        this.reconstruct();
                    }, 3000);
                }, 2500);
            }, 2000);
        }, 500);
    }

    reset() {
        // Clear annotations
        this.clearAnnotations();
        
        // Remove all matrices
        Object.keys(this.matrices).forEach(key => {
            if (this.matrices[key]) {
                this.scene.remove(this.matrices[key]);
                this.matrices[key] = null;
            }
        });
        
        // Remove operators and labels
        const toRemove = [];
        this.scene.children.forEach(child => {
            if (child instanceof THREE.Sprite && !child.userData.isBackground) {
                toRemove.push(child);
            }
            if (child instanceof THREE.ArrowHelper) {
                toRemove.push(child);
            }
        });
        toRemove.forEach(obj => this.scene.remove(obj));
        
        this.currentStep = 0;
        document.getElementById('result-display').textContent = '';
        document.getElementById('matrix-preview').innerHTML = '<div style="text-align: center; opacity: 0.5;">No matrix displayed yet</div>';
        this.updateStepIndicator('Click "Show Original Matrix" to begin');
    }

    animateScale(object, targetScale, duration) {
        const startScale = object.scale.clone();
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = this.easeOutCubic(progress);
            
            object.scale.lerpVectors(startScale, targetScale, eased);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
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

    animateOpacity(object, targetOpacity, duration) {
        object.traverse(child => {
            if (child.material && child.material.transparent) {
                const startOpacity = child.material.opacity;
                const startTime = Date.now();
                
                const animate = () => {
                    const elapsed = Date.now() - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    
                    child.material.opacity = startOpacity + (targetOpacity - startOpacity) * progress;
                    
                    if (progress < 1) {
                        requestAnimationFrame(animate);
                    }
                };
                animate();
            }
        });
    }

    flashMatrix(matrix) {
        matrix.traverse(child => {
            if (child.material && child.material.emissive) {
                const originalIntensity = child.material.emissiveIntensity;
                child.material.emissiveIntensity = 1.0;
                
                setTimeout(() => {
                    child.material.emissiveIntensity = originalIntensity;
                }, 300);
            }
        });
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    updateStepIndicator(text) {
        document.getElementById('step-indicator').textContent = text;
    }

    updateMatrixPreview(matrix, label) {
        const preview = document.getElementById('matrix-preview');
        let html = `<strong>${label}</strong><br><br>`;
        
        matrix.forEach(row => {
            html += '[  ';
            row.forEach(val => {
                html += `${val.toFixed(2).padStart(6, ' ')}  `;
            });
            html += ']<br>';
        });
        
        preview.innerHTML = html;
    }

    setupEventListeners() {
        document.getElementById('show-original-btn').addEventListener('click', () => this.showOriginalMatrix());
        document.getElementById('decompose-btn').addEventListener('click', () => this.decompose());
        document.getElementById('show-matrices-btn').addEventListener('click', () => this.showFactorMatrices());
        document.getElementById('reconstruct-btn').addEventListener('click', () => this.reconstruct());
        document.getElementById('animate-btn').addEventListener('click', () => this.playFullAnimation());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Rotate matrices slightly
        Object.keys(this.matrices).forEach(key => {
            if (this.matrices[key]) {
                this.matrices[key].rotation.y = Math.sin(time * 0.3) * 0.1;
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
    new MatrixFactorizationDemo();
});
