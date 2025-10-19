// Content-Based Recommendation System - Interactive 3D Demo
class ContentBasedDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        this.movies = [];
        this.movieMeshes = [];
        this.userProfile = null;
        this.userProfileMesh = null;
        this.likedMovies = [];
        this.similarMovies = [];
        this.recommendations = [];
        this.connections = [];
        this.annotations = [];
        
        this.genres = ['Action', 'Drama', 'Comedy', 'Sci-Fi', 'Romance', 'Thriller', 'Animation'];
        this.genreColors = {
            'Action': 0xef4444,
            'Drama': 0x3b82f6,
            'Comedy': 0xf59e0b,
            'Sci-Fi': 0x8b5cf6,
            'Romance': 0xec4899,
            'Thriller': 0x10b981,
            'Animation': 0x06b6d4
        };
        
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
        this.camera.position.set(40, 30, 40);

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

        const pointLight = new THREE.PointLight(0xffd700, 1.5, 100);
        pointLight.position.set(0, 30, 0);
        this.scene.add(pointLight);

        // Grid
        const gridHelper = new THREE.GridHelper(100, 50, 0x667eea, 0x444466);
        gridHelper.position.y = -12;
        this.scene.add(gridHelper);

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

    generateMovies() {
        this.clearScene();
        
        const numMovies = 30;
        this.movies = [];
        
        // Generate movies with random features
        for (let i = 0; i < numMovies; i++) {
            const genre = this.genres[Math.floor(Math.random() * this.genres.length)];
            const features = {
                genre: genre,
                action: Math.random(),
                drama: Math.random(),
                comedy: Math.random(),
                scifi: Math.random(),
                romance: Math.random()
            };
            
            // Position based on features (2D projection of feature space)
            const angle = Math.random() * Math.PI * 2;
            const radius = 15 + Math.random() * 15;
            
            const movie = {
                id: i,
                name: `Movie ${i + 1}`,
                genre: genre,
                features: features,
                x: Math.cos(angle) * radius,
                y: (Math.random() - 0.5) * 10,
                z: Math.sin(angle) * radius,
                liked: false
            };
            
            this.movies.push(movie);
            
            // Create movie mesh (cube with film reel texture)
            const geometry = new THREE.BoxGeometry(1.5, 2, 0.3);
            const color = this.genreColors[genre] || 0x3b82f6;
            const material = new THREE.MeshPhongMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.3,
                shininess: 100
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(movie.x, movie.y, movie.z);
            mesh.userData.movieId = i;
            mesh.userData.type = 'movie';
            
            // Add edges
            const edges = new THREE.EdgesGeometry(geometry);
            const edgeMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 });
            const edgeMesh = new THREE.LineSegments(edges, edgeMaterial);
            mesh.add(edgeMesh);
            
            // Add film reel decoration
            this.addFilmReelDecoration(mesh);
            
            this.scene.add(mesh);
            this.movieMeshes.push(mesh);
        }
        
        document.getElementById('movie-count').textContent = numMovies;
        
        this.updateStepIndicator('✅ Movie catalog generated! Click "User Likes Movie" to start.');
        this.updateResult(`🎬 Created ${numMovies} movies with diverse features (genre, action, drama, comedy, etc.)`, 'fade-in');
        
        setTimeout(() => {
            this.createAnnotation(
                '🎬 Movie Catalog with Feature Vectors',
                new THREE.Vector3(0, 25, 0),
                0xa78bfa,
                45
            );
        }, 500);
    }

    addFilmReelDecoration(mesh) {
        // Add small circles to represent film reel holes
        const circleGeometry = new THREE.CircleGeometry(0.15, 8);
        const circleMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x000000,
            side: THREE.DoubleSide
        });
        
        for (let i = 0; i < 4; i++) {
            const circle = new THREE.Mesh(circleGeometry, circleMaterial);
            circle.position.set((i % 2 - 0.5) * 0.8, (Math.floor(i / 2) - 0.5) * 1.2, 0.16);
            mesh.add(circle);
        }
    }

    showFeatures() {
        if (this.movies.length === 0) {
            this.updateResult('⚠️ Please generate movies first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        
        // Show features for a few random movies
        const sampled = this.movies.slice(0, 5);
        
        sampled.forEach((movie, idx) => {
            setTimeout(() => {
                this.flashMesh(this.movieMeshes[movie.id]);
                
                const annotation = this.createAnnotation(
                    `${movie.name}: ${movie.genre}`,
                    new THREE.Vector3(movie.x, movie.y + 3, movie.z),
                    this.genreColors[movie.genre],
                    35
                );
                
            }, idx * 600);
        });
        
        setTimeout(() => {
            let resultHTML = '🏷️ <strong>Movie Features Displayed!</strong><br><br>';
            sampled.forEach(movie => {
                resultHTML += `<strong>${movie.name}:</strong> ${movie.genre}<br>`;
                resultHTML += `Features: Action=${movie.features.action.toFixed(2)}, `;
                resultHTML += `Drama=${movie.features.drama.toFixed(2)}<br><br>`;
            });
            this.updateResult(resultHTML, 'fade-in');
        }, sampled.length * 600 + 500);
        
        this.updateStepIndicator('🏷️ Movie features shown! Each movie has a feature vector describing it.');
    }

    userLikesMovie() {
        if (this.movies.length === 0) {
            this.updateResult('⚠️ Please generate movies first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        
        // User likes 3-5 random movies
        const numLikes = 3 + Math.floor(Math.random() * 3);
        const availableMovies = this.movies.filter(m => !m.liked);
        
        if (availableMovies.length === 0) {
            this.updateResult('⚠️ User already liked all available movies!', 'calculating');
            return;
        }
        
        for (let i = 0; i < Math.min(numLikes, availableMovies.length); i++) {
            const randomIdx = Math.floor(Math.random() * availableMovies.length);
            const movie = availableMovies.splice(randomIdx, 1)[0];
            
            setTimeout(() => {
                movie.liked = true;
                this.likedMovies.push(movie);
                
                // Change color to red (liked)
                const mesh = this.movieMeshes[movie.id];
                mesh.material.color.setHex(0xef4444);
                mesh.material.emissive.setHex(0xef4444);
                mesh.material.emissiveIntensity = 0.6;
                
                // Add heart icon
                this.addHeartIcon(mesh);
                
                // Pulse effect
                this.pulseMesh(mesh);
                
                // Add annotation
                this.createAnnotation(
                    `❤️ ${movie.name}`,
                    new THREE.Vector3(movie.x, movie.y + 3, movie.z),
                    0xef4444,
                    35
                );
                
            }, i * 600);
        }
        
        setTimeout(() => {
            document.getElementById('liked-count').textContent = this.likedMovies.length;
            
            let resultHTML = '❤️ <strong>User Liked Movies!</strong><br><br>';
            this.likedMovies.forEach(movie => {
                resultHTML += `${movie.name} (${movie.genre})<br>`;
            });
            
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator(`❤️ User liked ${this.likedMovies.length} movies! Click "Build User Profile" next.`);
        }, numLikes * 600 + 500);
    }

    addHeartIcon(mesh) {
        // Create heart shape
        const heartShape = new THREE.Shape();
        heartShape.moveTo(0, 0.2);
        heartShape.bezierCurveTo(0, 0.3, -0.2, 0.3, -0.2, 0.2);
        heartShape.bezierCurveTo(-0.2, 0, 0, -0.2, 0, -0.4);
        heartShape.bezierCurveTo(0, -0.2, 0.2, 0, 0.2, 0.2);
        heartShape.bezierCurveTo(0.2, 0.3, 0, 0.3, 0, 0.2);
        
        const extrudeSettings = { depth: 0.1, bevelEnabled: false };
        const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
        const material = new THREE.MeshPhongMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 0.5
        });
        
        const heart = new THREE.Mesh(geometry, material);
        heart.rotation.x = Math.PI;
        heart.position.set(0, 1.5, 0.2);
        heart.scale.set(0.8, 0.8, 0.8);
        heart.userData.isHeart = true;
        mesh.add(heart);
    }

    buildUserProfile() {
        if (this.likedMovies.length === 0) {
            this.updateResult('⚠️ User needs to like some movies first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.updateStepIndicator('📊 Building user profile from liked movies...');
        this.updateResult('🔄 Averaging feature vectors...', 'calculating');
        
        // Create user profile as average of liked movies' features
        this.userProfile = {
            action: 0,
            drama: 0,
            comedy: 0,
            scifi: 0,
            romance: 0
        };
        
        this.likedMovies.forEach(movie => {
            this.userProfile.action += movie.features.action;
            this.userProfile.drama += movie.features.drama;
            this.userProfile.comedy += movie.features.comedy;
            this.userProfile.scifi += movie.features.scifi;
            this.userProfile.romance += movie.features.romance;
        });
        
        const count = this.likedMovies.length;
        this.userProfile.action /= count;
        this.userProfile.drama /= count;
        this.userProfile.comedy /= count;
        this.userProfile.scifi /= count;
        this.userProfile.romance /= count;
        
        setTimeout(() => {
            // Create user profile visualization (large sphere)
            const geometry = new THREE.SphereGeometry(2, 32, 32);
            const material = new THREE.MeshPhongMaterial({
                color: 0xa78bfa,
                emissive: 0x8b5cf6,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.8,
                shininess: 150
            });
            
            this.userProfileMesh = new THREE.Mesh(geometry, material);
            this.userProfileMesh.position.set(0, 10, 0);
            
            // Add glow
            const glowGeometry = new THREE.SphereGeometry(2.5, 32, 32);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0xa78bfa,
                transparent: true,
                opacity: 0.2
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            this.userProfileMesh.add(glow);
            
            this.scene.add(this.userProfileMesh);
            
            // Add label
            this.createAnnotation(
                '👤 User Profile (Averaged Features)',
                new THREE.Vector3(0, 15, 0),
                0xa78bfa,
                40
            );
            
            // Connect to liked movies with subtle arrows
            this.likedMovies.forEach((movie, idx) => {
                setTimeout(() => {
                    this.createArrowConnection(
                        new THREE.Vector3(movie.x, movie.y, movie.z),
                        new THREE.Vector3(0, 10, 0),
                        0xa78bfa
                    );
                }, idx * 100);
            });
            
            let resultHTML = '📊 <strong>User Profile Created!</strong><br><br>';
            resultHTML += `Action: ${this.userProfile.action.toFixed(2)}<br>`;
            resultHTML += `Drama: ${this.userProfile.drama.toFixed(2)}<br>`;
            resultHTML += `Comedy: ${this.userProfile.comedy.toFixed(2)}<br>`;
            resultHTML += `Sci-Fi: ${this.userProfile.scifi.toFixed(2)}<br>`;
            resultHTML += `Romance: ${this.userProfile.romance.toFixed(2)}<br>`;
            
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator('✅ User profile built from liked movies! Click "Find Similar Movies" next.');
        }, 1000);
    }

    findSimilarMovies() {
        if (!this.userProfile) {
            this.updateResult('⚠️ Please build user profile first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.updateStepIndicator('🔍 Finding movies similar to user profile...');
        this.updateResult('🔄 Computing cosine similarity...', 'calculating');
        
        // Calculate similarity for each non-liked movie
        const candidates = this.movies.filter(m => !m.liked);
        const similarities = candidates.map(movie => {
            const similarity = this.cosineSimilarity(this.userProfile, movie.features);
            return { movie, similarity };
        });
        
        // Sort by similarity
        similarities.sort((a, b) => b.similarity - a.similarity);
        
        // Take top 5
        this.similarMovies = similarities.slice(0, 5).map(s => s.movie);
        
        setTimeout(() => {
            this.similarMovies.forEach((movie, idx) => {
                setTimeout(() => {
                    // Highlight similar movie
                    const mesh = this.movieMeshes[movie.id];
                    mesh.material.color.setHex(0x10b981);
                    mesh.material.emissive.setHex(0x10b981);
                    mesh.material.emissiveIntensity = 0.6;
                    
                    // Pulse effect
                    this.pulseMesh(mesh);
                    
                    // Create subtle arrow to user profile
                    this.createArrowConnection(
                        new THREE.Vector3(0, 10, 0),
                        new THREE.Vector3(movie.x, movie.y, movie.z),
                        0x10b981
                    );
                    
                    // Add annotation
                    const sim = similarities.find(s => s.movie.id === movie.id).similarity;
                    this.createAnnotation(
                        `${movie.name} (${(sim * 100).toFixed(0)}%)`,
                        new THREE.Vector3(movie.x, movie.y + 3, movie.z),
                        0x10b981,
                        35
                    );
                    
                }, idx * 500);
            });
            
            setTimeout(() => {
                document.getElementById('similar-count').textContent = this.similarMovies.length;
                
                let resultHTML = '✨ <strong>Similar Movies Found!</strong><br><br>';
                this.similarMovies.forEach(movie => {
                    const sim = similarities.find(s => s.movie.id === movie.id).similarity;
                    resultHTML += `${movie.name} (${movie.genre}) - ${(sim * 100).toFixed(0)}% match<br>`;
                });
                
                this.updateResult(resultHTML, 'fade-in');
                this.updateStepIndicator('✅ Found movies similar to user profile! Click "Generate Recommendations".');
            }, this.similarMovies.length * 500 + 500);
            
        }, 1000);
    }

    generateRecommendations() {
        if (this.similarMovies.length === 0) {
            this.updateResult('⚠️ Please find similar movies first!', 'calculating');
            return;
        }
        
        this.clearAnnotations();
        this.recommendations = [...this.similarMovies];
        
        this.createAnnotation(
            '🎁 Generating Recommendations...',
            new THREE.Vector3(0, 25, 0),
            0xffd700,
            45
        );
        
        this.recommendations.forEach((movie, idx) => {
            setTimeout(() => {
                // Change to gold (recommended)
                const mesh = this.movieMeshes[movie.id];
                mesh.material.color.setHex(0xffd700);
                mesh.material.emissive.setHex(0xffaa00);
                mesh.material.emissiveIntensity = 0.7;
                
                // Add star icon
                this.addStarIcon(mesh);
                
                // Create recommendation beam
                this.createRecommendationBeam(movie);
                
                // Flash effect
                this.flashMesh(mesh);
                
            }, idx * 700);
        });
        
        setTimeout(() => {
            document.getElementById('recommend-count').textContent = this.recommendations.length;
            
            let resultHTML = '🎁 <strong>Recommendations Generated!</strong><br><br>';
            resultHTML += `Based on user's liked movies:<br>`;
            this.likedMovies.forEach(m => {
                resultHTML += `• ${m.name} (${m.genre})<br>`;
            });
            resultHTML += `<br><strong>Recommended:</strong><br>`;
            this.recommendations.forEach(m => {
                resultHTML += `🌟 ${m.name} (${m.genre})<br>`;
            });
            
            this.updateResult(resultHTML, 'fade-in');
            this.updateStepIndicator('🎉 Recommendations ready! Movies similar to what user liked.');
        }, this.recommendations.length * 700 + 500);
    }

    addStarIcon(mesh) {
        const starShape = new THREE.Shape();
        const outerRadius = 0.5;
        const innerRadius = 0.2;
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
        
        const extrudeSettings = { depth: 0.1, bevelEnabled: false };
        const geometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
        const material = new THREE.MeshPhongMaterial({
            color: 0xffd700,
            emissive: 0xffaa00,
            emissiveIntensity: 0.7
        });
        
        const star = new THREE.Mesh(geometry, material);
        star.rotation.x = Math.PI / 2;
        star.position.set(0, -1.5, 0.2);
        star.userData.isStar = true;
        mesh.add(star);
    }

    createArrowConnection(start, end, color) {
        const direction = new THREE.Vector3().subVectors(end, start);
        const length = direction.length();
        
        // Create thick line using cylinder
        const cylinderGeometry = new THREE.CylinderGeometry(0.08, 0.08, length, 8);
        const cylinderMaterial = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.7
        });
        
        const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial);
        
        // Position and orient the cylinder
        cylinder.position.copy(start).add(direction.clone().multiplyScalar(0.5));
        cylinder.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        cylinder.userData.isConnection = true;
        this.scene.add(cylinder);
        this.connections.push(cylinder);
        
        // Create arrow head (cone)
        const coneGeometry = new THREE.ConeGeometry(0.25, 0.6, 8);
        const coneMaterial = new THREE.MeshPhongMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.8
        });
        
        const cone = new THREE.Mesh(coneGeometry, coneMaterial);
        cone.position.copy(end);
        cone.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.clone().normalize()
        );
        
        cone.userData.isConnection = true;
        this.scene.add(cone);
        this.connections.push(cone);
    }

    createRecommendationBeam(movie) {
        // Create glowing ring effect instead of particle burst
        const ringGeometry = new THREE.RingGeometry(0.5, 1.5, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffd700,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.set(movie.x, movie.y, movie.z);
        ring.rotation.x = Math.PI / 2;
        ring.userData.isRing = true;
        ring.userData.lifetime = 60;
        ring.userData.maxScale = 3;
        
        this.scene.add(ring);
        this.annotations.push(ring);
    }

    completeDemo() {
        this.clearScene();
        
        setTimeout(() => {
            this.generateMovies();
            
            setTimeout(() => {
                this.userLikesMovie();
                
                setTimeout(() => {
                    this.buildUserProfile();
                    
                    setTimeout(() => {
                        this.findSimilarMovies();
                        
                        setTimeout(() => {
                            this.generateRecommendations();
                        }, 3000);
                    }, 2500);
                }, 2500);
            }, 2000);
        }, 500);
    }

    cosineSimilarity(profile, features) {
        const dot = profile.action * features.action +
                    profile.drama * features.drama +
                    profile.comedy * features.comedy +
                    profile.scifi * features.scifi +
                    profile.romance * features.romance;
        
        const magProfile = Math.sqrt(
            profile.action ** 2 + profile.drama ** 2 + profile.comedy ** 2 +
            profile.scifi ** 2 + profile.romance ** 2
        );
        
        const magFeatures = Math.sqrt(
            features.action ** 2 + features.drama ** 2 + features.comedy ** 2 +
            features.scifi ** 2 + features.romance ** 2
        );
        
        return dot / (magProfile * magFeatures);
    }

    createThickConnection(start, end, color, radius) {
        // Create a subtle dotted line instead of thick cylinder
        const points = [];
        const segments = 20;
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const point = new THREE.Vector3().lerpVectors(start, end, t);
            points.push(point);
        }
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineDashedMaterial({
            color: color,
            dashSize: 0.3,
            gapSize: 0.2,
            transparent: true,
            opacity: 0.4,
            linewidth: 2
        });
        
        const line = new THREE.Line(geometry, material);
        line.computeLineDistances();
        line.userData.isConnection = true;
        
        this.scene.add(line);
        this.connections.push(line);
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

    clearConnections() {
        this.connections.forEach(conn => this.scene.remove(conn));
        this.connections = [];
    }

    clearAnnotations() {
        this.annotations.forEach(annotation => this.scene.remove(annotation));
        this.annotations = [];
    }

    clearScene() {
        this.clearConnections();
        this.clearAnnotations();
        
        this.movieMeshes.forEach(mesh => this.scene.remove(mesh));
        if (this.userProfileMesh) {
            this.scene.remove(this.userProfileMesh);
            this.userProfileMesh = null;
        }
        
        this.movieMeshes = [];
        this.movies = [];
        this.likedMovies = [];
        this.similarMovies = [];
        this.recommendations = [];
        this.userProfile = null;
        
        document.getElementById('movie-count').textContent = '0';
        document.getElementById('liked-count').textContent = '0';
        document.getElementById('similar-count').textContent = '0';
        document.getElementById('recommend-count').textContent = '0';
    }

    reset() {
        this.clearScene();
        this.updateStepIndicator('🚀 Click "Generate Movies" to create a movie catalog with features');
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
        document.getElementById('generate-btn').addEventListener('click', () => this.generateMovies());
        document.getElementById('show-features-btn').addEventListener('click', () => this.showFeatures());
        document.getElementById('user-likes-btn').addEventListener('click', () => this.userLikesMovie());
        document.getElementById('build-profile-btn').addEventListener('click', () => this.buildUserProfile());
        document.getElementById('find-similar-btn').addEventListener('click', () => this.findSimilarMovies());
        document.getElementById('recommend-btn').addEventListener('click', () => this.generateRecommendations());
        document.getElementById('show-all-btn').addEventListener('click', () => this.completeDemo());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset());
    }

    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        const time = Date.now() * 0.001;

        // Rotate particles
        if (this.particles) {
            this.particles.rotation.y = time * 0.03;
        }

        // Rotate movie meshes slightly
        this.movieMeshes.forEach((mesh, idx) => {
            mesh.rotation.y = Math.sin(time + idx * 0.1) * 0.1;
        });

        // Pulse user profile
        if (this.userProfileMesh) {
            const scale = 1 + Math.sin(time * 2) * 0.1;
            this.userProfileMesh.scale.setScalar(scale);
            this.userProfileMesh.rotation.y = time * 0.3;
        }

        // Animate rings
        this.annotations.forEach(obj => {
            if (obj.userData.isRing && obj.userData.lifetime !== undefined) {
                obj.userData.lifetime--;
                
                const progress = 1 - (obj.userData.lifetime / 60);
                const scale = 1 + progress * obj.userData.maxScale;
                obj.scale.set(scale, scale, 1);
                obj.material.opacity = 0.8 * (1 - progress);
                
                if (obj.userData.lifetime <= 0) {
                    this.scene.remove(obj);
                }
            }
        });

        // Rotate decorations
        this.movieMeshes.forEach(mesh => {
            mesh.children.forEach(child => {
                if (child.userData.isHeart) {
                    child.rotation.y = time * 2;
                    child.position.y = 1.5 + Math.sin(time * 3) * 0.1;
                }
                if (child.userData.isStar) {
                    child.rotation.z = time * 2;
                }
            });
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
    new ContentBasedDemo();
});
