// Popularity-Based Recommendation System Demo
class PopularityBasedDemo {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = null;
        this.animationTime = 0;
        
        this.trendingItems = [
            {
                title: "No More CLASHMAS?! - Clash of Clans",
                category: "Gaming",
                views: "1.2M",
                engagement: 95,
                trending: "🔥",
                description: "Latest update on Clash of Clans seasonal events"
            },
            {
                title: "Daniel Radcliffe - Hot Wings Challenge",
                category: "Entertainment",
                views: "1.8M",
                engagement: 92,
                trending: "🔥",
                description: "Harry Potter star takes on the spicy wings challenge"
            },
            {
                title: "CNN's Jake Tapper Interview Special",
                category: "News",
                views: "820K",
                engagement: 88,
                trending: "📈",
                description: "Exclusive political interview making headlines"
            },
            {
                title: "Biden Policy Update - Breaking News",
                category: "Politics",
                views: "950K",
                engagement: 85,
                trending: "📈",
                description: "Latest developments in national policy"
            },
            {
                title: "COVID-19 Stimulus Bill Analysis",
                category: "News",
                views: "760K",
                engagement: 82,
                trending: "📊",
                description: "In-depth breakdown of the $900B package"
            },
            {
                title: "Tech Startup Funding Trends 2025",
                category: "Business",
                views: "540K",
                engagement: 78,
                trending: "📊",
                description: "Analysis of venture capital in technology sector"
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setup3DBackground();
        this.renderTrendingItems();
        this.renderPopularityChart();
        this.animate3D();
        this.startCounterAnimations();
    }
    
    setup3DBackground() {
        const canvas = document.getElementById('canvas-background');
        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 50;
        
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        this.createParticleSystem();
        this.createTrendingVisualization();
        
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);
        
        const pointLight1 = new THREE.PointLight(0x60a5fa, 1.2, 100);
        pointLight1.position.set(30, 30, 30);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0xa78bfa, 1.2, 100);
        pointLight2.position.set(-30, -30, 30);
        this.scene.add(pointLight2);
        
        const pointLight3 = new THREE.PointLight(0xec4899, 0.8, 80);
        pointLight3.position.set(0, 40, -20);
        this.scene.add(pointLight3);
        
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    createParticleSystem() {
        const particleCount = 600;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 200;
            positions[i + 1] = (Math.random() - 0.5) * 200;
            positions[i + 2] = (Math.random() - 0.5) * 200;
            
            const colorChoices = [
                new THREE.Color(0x60a5fa),
                new THREE.Color(0xa78bfa),
                new THREE.Color(0xec4899),
                new THREE.Color(0xfbbf24)
            ];
            const color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
            
            colors[i] = color.r;
            colors[i + 1] = color.g;
            colors[i + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }
    
    createTrendingVisualization() {
        // Create rising arrow shapes to represent trending content
        for (let i = 0; i < 8; i++) {
            const geometry = new THREE.ConeGeometry(1, 3, 4);
            const material = new THREE.MeshPhongMaterial({
                color: 0xfbbf24,
                transparent: true,
                opacity: 0.4,
                emissive: 0x442200
            });
            
            const arrow = new THREE.Mesh(geometry, material);
            arrow.position.set(
                (Math.random() - 0.5) * 60,
                (Math.random() - 0.5) * 60,
                (Math.random() - 0.5) * 40
            );
            arrow.rotation.x = Math.PI;
            
            arrow.userData = {
                velocityY: 0.05 + Math.random() * 0.1,
                initialY: arrow.position.y
            };
            
            this.scene.add(arrow);
        }
    }
    
    renderTrendingItems() {
        const grid = document.getElementById('trendingGrid');
        grid.innerHTML = '';
        
        this.trendingItems.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'trending-item';
            card.style.animationDelay = `${index * 0.1}s`;
            
            card.innerHTML = `
                <div class="trending-rank">#${index + 1}</div>
                <h3>${item.title}</h3>
                <p style="color: #9ca3af; margin: 10px 0;">${item.category}</p>
                <p style="margin: 10px 0;">${item.description}</p>
                <div class="trending-stats">
                    <div class="stat">
                        <div class="stat-value">${item.views}</div>
                        <div class="stat-label">Views</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${item.engagement}%</div>
                        <div class="stat-label">Engagement</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${item.trending}</div>
                        <div class="stat-label">Trend</div>
                    </div>
                </div>
            `;
            
            card.addEventListener('click', () => this.showItemDetails(item));
            grid.appendChild(card);
        });
    }
    
    renderPopularityChart() {
        const chart = document.getElementById('popularityChart');
        chart.innerHTML = '';
        
        const chartData = [
            { label: 'Gaming Content', value: 95, color: '#60a5fa' },
            { label: 'Entertainment', value: 92, color: '#a78bfa' },
            { label: 'News & Politics', value: 88, color: '#ec4899' },
            { label: 'Business', value: 78, color: '#fbbf24' },
            { label: 'Tech Reviews', value: 72, color: '#34d399' }
        ];
        
        chartData.forEach((data, index) => {
            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.innerHTML = `
                <div class="chart-label">${data.label}</div>
                <div class="chart-bar-fill" style="width: 0%; background: linear-gradient(90deg, ${data.color}, transparent);">
                    <span>${data.value}%</span>
                </div>
            `;
            chart.appendChild(bar);
            
            // Animate bars
            setTimeout(() => {
                const fill = bar.querySelector('.chart-bar-fill');
                fill.style.width = `${data.value}%`;
            }, index * 200);
        });
    }
    
    showItemDetails(item) {
        alert(`🔥 ${item.title}\n\n` +
              `Category: ${item.category}\n` +
              `Views: ${item.views}\n` +
              `Engagement: ${item.engagement}%\n` +
              `Status: ${item.trending} Trending\n\n` +
              `${item.description}\n\n` +
              `This content is popular among most users and recommended based on overall trends!`);
    }
    
    animate3D() {
        requestAnimationFrame(() => this.animate3D());
        
        this.animationTime += 0.01;
        
        if (this.particles) {
            this.particles.rotation.y += 0.001;
            this.particles.rotation.x += 0.0005;
        }
        
        // Animate trending arrows
        this.scene.children.forEach(child => {
            if (child.geometry && child.geometry.type === 'ConeGeometry') {
                child.position.y += child.userData.velocityY;
                child.rotation.z += 0.02;
                
                // Reset position when arrow goes too high
                if (child.position.y > 40) {
                    child.position.y = -40;
                }
                
                // Pulsing effect
                const scale = 1 + Math.sin(this.animationTime * 2 + child.position.x) * 0.1;
                child.scale.setScalar(scale);
            }
        });
        
        // Cinematic camera movement
        this.camera.position.x = Math.cos(this.animationTime * 0.1) * 10;
        this.camera.position.y = Math.sin(this.animationTime * 0.08) * 8;
        this.camera.lookAt(0, 0, 0);
        
        this.renderer.render(this.scene, this.camera);
    }
    
    startCounterAnimations() {
        // Animate numbers counting up
        const statValues = document.querySelectorAll('.stat-value');
        statValues.forEach(stat => {
            const text = stat.textContent;
            if (text.includes('M') || text.includes('K') || text.includes('%')) {
                this.animateCounter(stat);
            }
        });
    }
    
    animateCounter(element) {
        const text = element.textContent;
        const isPercent = text.includes('%');
        const isMillion = text.includes('M');
        const isThousand = text.includes('K');
        
        let targetValue = parseFloat(text);
        let suffix = '';
        
        if (isMillion) suffix = 'M';
        else if (isThousand) suffix = 'K';
        else if (isPercent) suffix = '%';
        
        let currentValue = 0;
        const increment = targetValue / 50;
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= targetValue) {
                currentValue = targetValue;
                clearInterval(timer);
            }
            element.textContent = currentValue.toFixed(1) + suffix;
        }, 30);
    }
}

// Global function to refresh trending content
function refreshTrending() {
    // Shuffle trending items
    const demo = window.popularityDemo;
    const items = [...demo.trendingItems];
    
    // Simple shuffle
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    
    // Update engagement randomly
    items.forEach(item => {
        item.engagement = Math.floor(75 + Math.random() * 20);
        const viewNum = parseFloat(item.views);
        const suffix = item.views.includes('M') ? 'M' : 'K';
        item.views = (viewNum + (Math.random() - 0.5) * 0.2).toFixed(1) + suffix;
    });
    
    demo.trendingItems = items;
    demo.renderTrendingItems();
    demo.renderPopularityChart();
    
    // Show success message
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = '✅ Refreshed!';
    button.style.background = 'linear-gradient(45deg, #34d399, #10b981)';
    
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = 'linear-gradient(45deg, #60a5fa, #a78bfa)';
    }, 2000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.popularityDemo = new PopularityBasedDemo();
});