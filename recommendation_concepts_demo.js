// Interactive Recommendation Systems Concept Demo with 3D Elements
class RecommendationConceptDemo {
    constructor() {
        this.currentSection = 'overview';
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        this.particles = [];
        this.userNodes = [];
        this.itemNodes = [];
        this.connections = [];
        this.userProfiles = [
            {
                interests: ['Technology', 'Science Fiction', 'Gaming'],
                recentActivity: ['Watched "Black Mirror"', 'Bought gaming laptop', 'Read AI articles'],
                preferences: ['High-tech gadgets', 'Futuristic content', 'Interactive media'],
                type: 'Tech Enthusiast'
            },
            {
                interests: ['Cooking', 'Travel', 'Photography'],
                recentActivity: ['Ordered cooking book', 'Searched vacation spots', 'Bought camera lens'],
                preferences: ['Authentic experiences', 'Creative content', 'Quality products'],
                type: 'Lifestyle Explorer'
            },
            {
                interests: ['Fitness', 'Health', 'Outdoor Activities'],
                recentActivity: ['Joined gym', 'Bought protein powder', 'Watched workout videos'],
                preferences: ['Active lifestyle', 'Health-focused', 'Goal-oriented'],
                type: 'Fitness Enthusiast'
            },
            {
                interests: ['Music', 'Art', 'Culture'],
                recentActivity: ['Attended concert', 'Visited art museum', 'Bought vinyl records'],
                preferences: ['Artistic expression', 'Cultural events', 'Vintage items'],
                type: 'Culture Lover'
            },
            {
                interests: ['Business', 'Finance', 'Leadership'],
                recentActivity: ['Read business books', 'Attended webinar', 'Invested in stocks'],
                preferences: ['Professional growth', 'Industry insights', 'Premium services'],
                type: 'Business Professional'
            }
        ];
        
        this.recommendationData = {
            'Tech Enthusiast': {
                movies: ['Dune (2021)', 'The Matrix Resurrections', 'Spider-Man: No Way Home', 'Tenet'],
                products: ['Gaming mechanical keyboard', 'Ultrawide monitor', 'VR headset', 'Smart home hub'],
                news: ['Latest iPhone 15 features', 'AI breakthrough in healthcare', 'Tesla autopilot updates', 'Quantum computing advances'],
                books: ['The Pragmatic Programmer', 'Clean Code', 'Atomic Habits', 'Sapiens']
            },
            'Lifestyle Explorer': {
                movies: ['Eat Pray Love', 'The Secret Life of Walter Mitty', 'Julie & Julia', 'Lost in Translation'],
                products: ['Professional camera backpack', 'Travel journal', 'Portable coffee maker', 'World map wall art'],
                news: ['Best hidden travel destinations 2025', 'Farm-to-table restaurants guide', 'Photography techniques for beginners', 'Sustainable travel tips'],
                books: ['Salt Fat Acid Heat', 'The Art of Travel', 'Wild', 'A Year in Provence']
            },
            'Fitness Enthusiast': {
                movies: ['Rocky', 'The Pursuit of Happyness', 'Ford v Ferrari', 'Free Solo'],
                products: ['Resistance bands set', 'Smart fitness watch', 'Protein blender bottle', 'Yoga mat'],
                news: ['New HIIT workout trends', 'Nutrition science updates', 'Marathon training tips', 'Mental health and exercise'],
                books: ['Atomic Habits', 'Can\'t Hurt Me', 'The Power of Now', 'Born to Run']
            },
            'Culture Lover': {
                movies: ['La La Land', 'The Grand Budapest Hotel', 'Midnight in Paris', 'Bohemian Rhapsody'],
                products: ['Vintage turntable', 'Art supply kit', 'Concert poster', 'Museum membership'],
                news: ['New art exhibitions opening', 'Music festival lineups 2025', 'Independent film releases', 'Cultural heritage preservation'],
                books: ['The Goldfinch', 'Just Kids', 'The Birth of Venus', 'The Art of Seeing']
            },
            'Business Professional': {
                movies: ['The Wolf of Wall Street', 'The Social Network', 'Steve Jobs', 'The Big Short'],
                products: ['Executive planner', 'Wireless presentation remote', 'Premium business card holder', 'Noise-canceling headphones'],
                news: ['Market analysis Q4 2025', 'Leadership strategies for remote teams', 'Startup funding trends', 'Digital transformation insights'],
                books: ['Good to Great', 'The Lean Startup', 'Thinking, Fast and Slow', 'The 7 Habits of Highly Effective People']
            }
        };
        
        this.platformStats = {
            netflix: { impact: '2/3 of rented movies', detail: 'recommendation-driven' },
            amazon: { impact: '35% of all sales', detail: 'from recommendations' },
            google: { impact: '38% more clicks', detail: 'through personalization' },
            youtube: { impact: '70% watch time', detail: 'from suggested videos' },
            imdb: { impact: '50% movie discovery', detail: 'via recommendations' }
        };
        
        this.init();
    }
    
    init() {
        this.setupNavigation();
        this.animateStats();
        this.startDemoAnimation();
        this.setupCanvas();
        this.create3DElements();
    }
    
    setupCanvas() {
        this.canvas = document.getElementById('simulationCanvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.canvas.width = 800;
            this.canvas.height = 400;
            this.startCanvasAnimation();
        }
    }
    
    create3DElements() {
        // Create floating particles for visual effects
        this.createParticles();
        this.createNodes();
    }
    
    createParticles() {
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * 800,
                y: Math.random() * 400,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                size: Math.random() * 3 + 1,
                opacity: Math.random() * 0.5 + 0.3,
                color: `hsl(${Math.random() * 60 + 40}, 70%, 60%)`
            });
        }
    }
    
    createNodes() {
        // Create user nodes
        for (let i = 0; i < 8; i++) {
            this.userNodes.push({
                x: 100 + Math.random() * 200,
                y: 100 + Math.random() * 200,
                vx: (Math.random() - 0.5) * 1,
                vy: (Math.random() - 0.5) * 1,
                size: 15 + Math.random() * 10,
                type: 'user',
                color: '#ff6b6b',
                connections: []
            });
        }
        
        // Create item nodes
        for (let i = 0; i < 12; i++) {
            this.itemNodes.push({
                x: 500 + Math.random() * 200,
                y: 100 + Math.random() * 200,
                vx: (Math.random() - 0.5) * 1,
                vy: (Math.random() - 0.5) * 1,
                size: 10 + Math.random() * 8,
                type: 'item',
                color: '#48dbfb',
                connections: []
            });
        }
        
        // Create connections
        this.userNodes.forEach(user => {
            const connectionCount = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < connectionCount; i++) {
                const item = this.itemNodes[Math.floor(Math.random() * this.itemNodes.length)];
                this.connections.push({
                    from: user,
                    to: item,
                    strength: Math.random(),
                    opacity: 0.3 + Math.random() * 0.4
                });
            }
        });
    }
    
    startCanvasAnimation() {
        const animate = () => {
            if (this.ctx && this.canvas) {
                this.updateCanvas();
            }
            this.animationId = requestAnimationFrame(animate);
        };
        animate();
    }
    
    updateCanvas() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, 'rgba(102, 126, 234, 0.1)');
        gradient.addColorStop(1, 'rgba(118, 75, 162, 0.1)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update and draw particles
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Bounce off edges
            if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
            
            // Draw particle
            this.ctx.save();
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
        
        // Draw connections
        this.connections.forEach(connection => {
            this.ctx.save();
            this.ctx.globalAlpha = connection.opacity;
            this.ctx.strokeStyle = '#feca57';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(connection.from.x, connection.from.y);
            this.ctx.lineTo(connection.to.x, connection.to.y);
            this.ctx.stroke();
            this.ctx.restore();
        });
        
        // Update and draw nodes
        [...this.userNodes, ...this.itemNodes].forEach(node => {
            node.x += node.vx;
            node.y += node.vy;
            
            // Bounce off edges
            if (node.x < node.size || node.x > this.canvas.width - node.size) node.vx *= -1;
            if (node.y < node.size || node.y > this.canvas.height - node.size) node.vy *= -1;
            
            // Draw node
            this.ctx.save();
            this.ctx.fillStyle = node.color;
            this.ctx.shadowColor = node.color;
            this.ctx.shadowBlur = 15;
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
            
            // Draw node label
            this.ctx.save();
            this.ctx.fillStyle = 'white';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(node.type === 'user' ? '👤' : '📱', node.x, node.y + 4);
            this.ctx.restore();
        });
    }
    
    setupNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Remove active class from all buttons and sections
                navButtons.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                
                // Add active class to clicked button and corresponding section
                e.target.classList.add('active');
                const sectionId = e.target.dataset.section;
                document.getElementById(sectionId).classList.add('active');
                
                this.currentSection = sectionId;
                
                // Trigger specific animations for each section
                this.triggerSectionAnimation(sectionId);
            });
        });
    }
    
    triggerSectionAnimation(sectionId) {
        switch(sectionId) {
            case 'benefits':
                this.animateBenefitCards();
                this.setupBenefitCardInteractions();
                break;
            case 'platforms':
                this.animatePlatformStats();
                break;
            case 'simulation':
                this.resetSimulation();
                break;
        }
    }
    
    setupBenefitCardInteractions() {
        const benefitCards = document.querySelectorAll('.benefit-card');
        
        benefitCards.forEach(card => {
            card.addEventListener('click', () => {
                // Toggle active state
                const wasActive = card.classList.contains('active');
                
                // Remove active from all cards
                benefitCards.forEach(c => c.classList.remove('active'));
                
                // Add active to clicked card if it wasn't active
                if (!wasActive) {
                    card.classList.add('active');
                    
                    // Scroll card into view smoothly
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
            
            // Add hover sound effect simulation (visual feedback)
            card.addEventListener('mouseenter', () => {
                if (!card.classList.contains('active')) {
                    card.style.transform = 'translateY(-12px) rotateX(5deg) scale(1.03)';
                }
            });
            
            card.addEventListener('mouseleave', () => {
                if (!card.classList.contains('active')) {
                    card.style.transform = '';
                }
            });
        });
    }
    
    animateBenefitCards() {
        const cards = document.querySelectorAll('.benefit-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.animation = 'none';
                card.offsetHeight; // Trigger reflow
                card.style.animation = 'fadeIn 0.6s ease-out forwards';
            }, index * 200);
        });
    }
    
    animatePlatformStats() {
        const platforms = document.querySelectorAll('.platform-demo');
        platforms.forEach((platform, index) => {
            setTimeout(() => {
                platform.style.animation = 'none';
                platform.offsetHeight; // Trigger reflow
                platform.style.animation = 'fadeIn 0.8s ease-out forwards';
                
                // Animate the stat values
                const statValue = platform.querySelector('.stat-value');
                if (statValue) {
                    this.animateStatValue(statValue, statValue.textContent);
                }
            }, index * 300);
        });
    }
    
    animateStatValue(element, finalValue) {
        const isPercentage = finalValue.includes('%');
        const isFraction = finalValue.includes('/');
        let targetNumber;
        
        if (isPercentage) {
            targetNumber = parseInt(finalValue);
        } else if (isFraction) {
            targetNumber = parseFloat(finalValue.split('/')[0]);
        } else {
            targetNumber = parseInt(finalValue);
        }
        
        let currentNumber = 0;
        const increment = targetNumber / 30; // 30 steps
        const timer = setInterval(() => {
            currentNumber += increment;
            if (currentNumber >= targetNumber) {
                currentNumber = targetNumber;
                clearInterval(timer);
            }
            
            if (isPercentage) {
                element.textContent = Math.floor(currentNumber) + '%';
            } else if (isFraction) {
                element.textContent = Math.floor(currentNumber) + '/3';
            } else {
                element.textContent = Math.floor(currentNumber) + '%';
            }
        }, 50);
    }
    
    animateStats() {
        // Animate concept cards on load
        setTimeout(() => {
            const cards = document.querySelectorAll('.concept-card');
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    card.style.transition = 'all 0.6s ease-out';
                    
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 100);
                }, index * 200);
            });
        }, 500);
    }
    
    startDemoAnimation() {
        // Animate flow steps
        const flowSteps = document.querySelectorAll('.flow-step');
        flowSteps.forEach((step, index) => {
            setTimeout(() => {
                step.style.animation = 'fadeIn 0.8s ease-out forwards';
            }, index * 400 + 1000);
        });
    }
    
    resetSimulation() {
        document.getElementById('userInterests').innerHTML = '<p>Click "Generate Recommendation" to see a user profile!</p>';
        document.getElementById('recommendations').innerHTML = '<p>Recommendations will appear here...</p>';
    }
    
    regenerateSimulation() {
        // Clear existing elements
        this.userNodes = [];
        this.itemNodes = [];
        this.connections = [];
        this.particles = [];
        
        // Recreate with new animation
        this.createParticles();
        this.createNodes();
    }
}

// Global function for the recommendation generator
function generateRecommendation() {
    const demo = window.recommendationDemo;
    const randomProfile = demo.userProfiles[Math.floor(Math.random() * demo.userProfiles.length)];
    const recommendations = demo.recommendationData[randomProfile.type];
    
    // Get elements
    const button = event.target;
    const arrow = document.querySelector('.recommendation-arrow');
    const userProfile = document.getElementById('userProfile');
    const itemSuggestion = document.getElementById('itemSuggestion');
    const userInterestsDiv = document.getElementById('userInterests');
    const recommendationsDiv = document.getElementById('recommendations');
    
    // Add processing state
    button.classList.add('processing');
    button.textContent = '⚡ Processing...';
    arrow.classList.add('processing');
    
    // Show loading state
    userInterestsDiv.innerHTML = '<p style="text-align: center;">🔄 Analyzing user profile<span class="loading-dots">...</span></p>';
    recommendationsDiv.innerHTML = '<p style="text-align: center;">🤖 Generating recommendations<span class="loading-dots">...</span></p>';
    
    // Animate user profile update
    setTimeout(() => {
        userProfile.classList.add('active');
        userInterestsDiv.style.opacity = '0';
        userInterestsDiv.style.transform = 'translateX(-30px)';
        
        setTimeout(() => {
            userInterestsDiv.innerHTML = `
                <p><strong>👤 User Type:</strong> <span style="color: #feca57;">${randomProfile.type}</span></p>
                <p><strong>🎯 Interests:</strong> ${randomProfile.interests.join(', ')}</p>
                <p><strong>📊 Recent Activity:</strong></p>
                <ul style="text-align: left; margin-left: 20px;">
                    ${randomProfile.recentActivity.map(activity => `<li>✅ ${activity}</li>`).join('')}
                </ul>
                <p><strong>💡 Preferences:</strong> ${randomProfile.preferences.join(', ')}</p>
            `;
            
            userInterestsDiv.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            userInterestsDiv.style.opacity = '1';
            userInterestsDiv.style.transform = 'translateX(0)';
            
            setTimeout(() => userProfile.classList.remove('active'), 1000);
        }, 400);
    }, 800);
    
    // Animate recommendations update
    setTimeout(() => {
        itemSuggestion.classList.add('active');
        recommendationsDiv.style.opacity = '0';
        recommendationsDiv.style.transform = 'translateX(30px)';
        
        setTimeout(() => {
            const categories = ['movies', 'products', 'news', 'books'];
            const randomCategory = categories[Math.floor(Math.random() * categories.length)];
            const items = recommendations[randomCategory];
            const selectedItems = items.slice(0, 3);
            
            let categoryIcon = '';
            let categoryEmoji = '';
            switch(randomCategory) {
                case 'movies': 
                    categoryIcon = '🎬'; 
                    categoryEmoji = '🍿';
                    break;
                case 'products': 
                    categoryIcon = '🛍️'; 
                    categoryEmoji = '📦';
                    break;
                case 'news': 
                    categoryIcon = '📰'; 
                    categoryEmoji = '📱';
                    break;
                case 'books': 
                    categoryIcon = '📚'; 
                    categoryEmoji = '📖';
                    break;
            }
            
            const matchScore = 85 + Math.floor(Math.random() * 15);
            
            recommendationsDiv.innerHTML = `
                <h4 style="color: #48dbfb; margin-bottom: 15px;">${categoryIcon} Recommended ${randomCategory.charAt(0).toUpperCase() + randomCategory.slice(1)}</h4>
                <ul style="text-align: left; margin-left: 20px; margin-top: 15px;">
                    ${selectedItems.map((item, index) => `
                        <li style="animation: fadeIn 0.5s ease-out ${index * 0.2}s forwards; opacity: 0;">
                            ${categoryEmoji} <strong>${item}</strong>
                        </li>
                    `).join('')}
                </ul>
                <p style="margin-top: 20px; text-align: center;">
                    <span class="match-score">
                        🎯 Match Score: ${matchScore}% confidence
                    </span>
                </p>
            `;
            
            recommendationsDiv.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            recommendationsDiv.style.opacity = '1';
            recommendationsDiv.style.transform = 'translateX(0)';
            
            setTimeout(() => itemSuggestion.classList.remove('active'), 1000);
        }, 600);
    }, 1400);
    
    // Reset button and arrow
    setTimeout(() => {
        arrow.classList.remove('processing');
        button.classList.remove('processing');
        button.textContent = '🎯 Generate New Recommendation';
        button.style.background = 'linear-gradient(45deg, #48dbfb, #00d2d3)';
        
        setTimeout(() => {
            button.style.background = 'linear-gradient(45deg, #667eea, #764ba2)';
        }, 1000);
    }, 2500);
    
    // Add confetti effect
    createConfetti();
}

// Confetti effect function
function createConfetti() {
    const colors = ['#ff6b6b', '#48dbfb', '#feca57', '#ff9ff3', '#54a0ff'];
    const confettiCount = 30;
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '50%';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '10000';
        confetti.style.opacity = '1';
        confetti.style.transform = 'scale(0)';
        confetti.style.transition = 'all 1s ease-out';
        
        document.body.appendChild(confetti);
        
        setTimeout(() => {
            confetti.style.top = (Math.random() * window.innerHeight) + 'px';
            confetti.style.left = (parseFloat(confetti.style.left) + (Math.random() - 0.5) * 400) + 'px';
            confetti.style.transform = `scale(${Math.random() * 2 + 1}) rotate(${Math.random() * 720}deg)`;
            confetti.style.opacity = '0';
        }, 50);
        
        setTimeout(() => {
            document.body.removeChild(confetti);
        }, 1500);
    }
}
    
    // Animate user profile update
    const userInterestsDiv = document.getElementById('userInterests');
    userInterestsDiv.style.opacity = '0';
    userInterestsDiv.style.transform = 'translateX(-20px)';
    
    setTimeout(() => {
        userInterestsDiv.innerHTML = `
            <p><strong>User Type:</strong> ${randomProfile.type}</p>
            <p><strong>Interests:</strong> ${randomProfile.interests.join(', ')}</p>
            <p><strong>Recent Activity:</strong></p>
            <ul style="text-align: left; margin-left: 20px;">
                ${randomProfile.recentActivity.map(activity => `<li>${activity}</li>`).join('')}
            </ul>
            <p><strong>Preferences:</strong> ${randomProfile.preferences.join(', ')}</p>
        `;
        
        userInterestsDiv.style.transition = 'all 0.5s ease-out';
        userInterestsDiv.style.opacity = '1';
        userInterestsDiv.style.transform = 'translateX(0)';
    }, 300);
    
    // Animate recommendations update
    const recommendationsDiv = document.getElementById('recommendations');
    recommendationsDiv.style.opacity = '0';
    recommendationsDiv.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        const categories = ['movies', 'products', 'news', 'books'];
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const items = recommendations[randomCategory];
        const selectedItems = items.slice(0, 3); // Get first 3 items
        
        let categoryIcon = '';
        switch(randomCategory) {
            case 'movies': categoryIcon = '🎬'; break;
            case 'products': categoryIcon = '🛍️'; break;
            case 'news': categoryIcon = '📰'; break;
            case 'books': categoryIcon = '📚'; break;
        }
        
        recommendationsDiv.innerHTML = `
            <h4>${categoryIcon} Recommended ${randomCategory.charAt(0).toUpperCase() + randomCategory.slice(1)}</h4>
            <ul style="text-align: left; margin-left: 20px; margin-top: 10px;">
                ${selectedItems.map(item => `<li>✨ ${item}</li>`).join('')}
            </ul>
            <p style="margin-top: 15px; font-size: 0.9em; color: #feca57;">
                <strong>Match Score:</strong> ${85 + Math.floor(Math.random() * 15)}% confidence
            </p>
        `;
        
        recommendationsDiv.style.transition = 'all 0.5s ease-out';
        recommendationsDiv.style.opacity = '1';
        recommendationsDiv.style.transform = 'translateX(0)';
    }, 600);
    
    // Add success animation to the button
// Initialize the demo when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.recommendationDemo = new RecommendationConceptDemo();
});

// Show example detail modal
function showExampleDetail(type) {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    const exampleData = {
        movies: {
            icon: '🎬',
            title: 'Movie Recommendation System',
            description: 'Movie recommendation systems analyze your viewing history, ratings, and preferences to suggest films you\'ll love.',
            steps: [
                '<strong>Collect Data:</strong> Track watched movies, ratings, watch time, genre preferences',
                '<strong>Analyze Patterns:</strong> Identify similar users with comparable tastes (collaborative filtering)',
                '<strong>Content Analysis:</strong> Analyze movie attributes like genre, actors, directors, themes',
                '<strong>Generate Predictions:</strong> Calculate match scores based on similarity and popularity',
                '<strong>Personalize:</strong> Rank recommendations based on your unique viewing patterns'
            ],
            examples: '"Because you watched The Matrix" → Suggests: Blade Runner 2049, Inception, Tenet'
        },
        products: {
            icon: '🛒',
            title: 'Product Recommendation System',
            description: 'E-commerce platforms use sophisticated algorithms to suggest products based on your browsing and purchase history.',
            steps: [
                '<strong>Track Behavior:</strong> Monitor browsing history, cart additions, purchases, searches',
                '<strong>Item Association:</strong> Find products frequently bought together (market basket analysis)',
                '<strong>User Segmentation:</strong> Group users with similar purchase patterns',
                '<strong>Cross-sell & Upsell:</strong> Suggest complementary or premium alternatives',
                '<strong>Real-time Updates:</strong> Adjust recommendations based on current session activity'
            ],
            examples: '"Customers who bought this also bought" → Phone case, Screen protector, Charger'
        },
        news: {
            icon: '📰',
            title: 'News Recommendation System',
            description: 'News platforms curate personalized feeds by analyzing your reading habits, interests, and engagement patterns.',
            steps: [
                '<strong>Interest Profiling:</strong> Identify topics you read most (technology, sports, politics)',
                '<strong>Engagement Tracking:</strong> Measure time spent, shares, comments on articles',
                '<strong>Content Classification:</strong> Tag articles with topics, entities, sentiment',
                '<strong>Freshness Factor:</strong> Balance relevance with timeliness and trending topics',
                '<strong>Diversity:</strong> Ensure varied perspectives while matching your interests'
            ],
            examples: 'Read 5 AI articles → Recommends: Latest AI breakthroughs, Machine learning tutorials, Tech startup news'
        }
    };
    
    const data = exampleData[type];
    
    modalBody.innerHTML = `
        <h2>${data.icon} ${data.title}</h2>
        <p style="font-size: 1.15em; color: #e0e0e0;">${data.description}</p>
        
        <div class="algorithm-steps">
            <h3>🔍 How It Works:</h3>
            <ol>
                ${data.steps.map(step => `<li>${step}</li>`).join('')}
            </ol>
        </div>
        
        <div style="background: rgba(254, 202, 87, 0.1); padding: 20px; border-radius: 15px; margin-top: 20px; border: 2px solid rgba(254, 202, 87, 0.3);">
            <h4 style="color: #feca57; margin-bottom: 10px;">💡 Real Example:</h4>
            <p style="font-size: 1.05em;">${data.examples}</p>
        </div>
    `;
    
    modal.classList.add('active');
    
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('detailModal');
    if (e.target === modal) {
        closeDetailModal();
    }
});