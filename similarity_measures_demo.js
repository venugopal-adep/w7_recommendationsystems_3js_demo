// Interactive Similarity Measures Demo
class SimilarityCalculator {
    constructor() {
        this.examples = {
            sparse: {
                userA: [5, 0, 3, 0, 4],
                userB: [4, 0, 2, 0, 5],
                name: 'Sparse Data'
            },
            bias: {
                userA: [5, 4, 5, 4, 5],
                userB: [2, 1, 2, 1, 2],
                name: 'Rating Bias'
            },
            dense: {
                userA: [5, 4, 3, 5, 2],
                userB: [5, 4, 3, 4, 2],
                name: 'Dense Data'
            }
        };
    }
    
    // Cosine Similarity: measures angle between vectors
    cosineSimilarity(vectorA, vectorB) {
        // Filter out zeros for sparse data
        const pairs = vectorA.map((val, idx) => [val, vectorB[idx]])
                             .filter(([a, b]) => a > 0 && b > 0);
        
        if (pairs.length === 0) return 0;
        
        const a = pairs.map(p => p[0]);
        const b = pairs.map(p => p[1]);
        
        const dotProduct = a.reduce((sum, val, idx) => sum + val * b[idx], 0);
        const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
        const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
        
        if (magnitudeA === 0 || magnitudeB === 0) return 0;
        
        return dotProduct / (magnitudeA * magnitudeB);
    }
    
    // Pearson Correlation: measures linear correlation
    pearsonCorrelation(vectorA, vectorB) {
        // Filter out zeros for sparse data
        const pairs = vectorA.map((val, idx) => [val, vectorB[idx]])
                             .filter(([a, b]) => a > 0 && b > 0);
        
        if (pairs.length < 2) return 0;
        
        const a = pairs.map(p => p[0]);
        const b = pairs.map(p => p[1]);
        const n = a.length;
        
        // Calculate means
        const meanA = a.reduce((sum, val) => sum + val, 0) / n;
        const meanB = b.reduce((sum, val) => sum + val, 0) / n;
        
        // Calculate deviations
        const deviationsA = a.map(val => val - meanA);
        const deviationsB = b.map(val => val - meanB);
        
        // Calculate numerator
        const numerator = deviationsA.reduce((sum, val, idx) => 
            sum + val * deviationsB[idx], 0);
        
        // Calculate denominator
        const sumSquaresA = deviationsA.reduce((sum, val) => sum + val * val, 0);
        const sumSquaresB = deviationsB.reduce((sum, val) => sum + val * val, 0);
        
        if (sumSquaresA === 0 || sumSquaresB === 0) return 0;
        
        return numerator / Math.sqrt(sumSquaresA * sumSquaresB);
    }
    
    // Euclidean Distance: measures absolute distance
    euclideanDistance(vectorA, vectorB) {
        // Filter out zeros for sparse data
        const pairs = vectorA.map((val, idx) => [val, vectorB[idx]])
                             .filter(([a, b]) => a > 0 && b > 0);
        
        if (pairs.length === 0) return 0;
        
        const sumSquaredDiff = pairs.reduce((sum, [a, b]) => 
            sum + Math.pow(a - b, 2), 0);
        
        return Math.sqrt(sumSquaredDiff);
    }
    
    // Get interpretation for each measure
    interpretCosine(value) {
        if (value >= 0.9) return '🟢 Excellent match! Users have very similar preferences.';
        if (value >= 0.7) return '🟡 Good match! Users have similar taste.';
        if (value >= 0.5) return '🟠 Moderate similarity. Some overlap in preferences.';
        return '🔴 Low similarity. Users have different preferences.';
    }
    
    interpretPearson(value) {
        if (value >= 0.8) return '🟢 Strong positive correlation! Same rating trends.';
        if (value >= 0.5) return '🟡 Moderate positive correlation.';
        if (value >= 0) return '🟠 Weak positive correlation.';
        if (value >= -0.5) return '🟠 Weak negative correlation.';
        return '🔴 Strong negative correlation! Opposite preferences.';
    }
    
    interpretEuclidean(value) {
        if (value <= 2) return '🟢 Very close! Minimal difference between users.';
        if (value <= 4) return '🟡 Fairly close. Some differences exist.';
        if (value <= 6) return '🟠 Moderate distance. Notable differences.';
        return '🔴 Large distance! Significant differences.';
    }
}

// Global calculator instance
const calculator = new SimilarityCalculator();

// Calculate all similarities
function calculateSimilarities() {
    // Get input values
    const userAInputs = document.querySelectorAll('#userA input');
    const userBInputs = document.querySelectorAll('#userB input');
    
    const vectorA = Array.from(userAInputs).map(input => parseFloat(input.value) || 0);
    const vectorB = Array.from(userBInputs).map(input => parseFloat(input.value) || 0);
    
    // Validate inputs
    if (vectorA.length === 0 || vectorB.length === 0) {
        alert('Please enter valid ratings!');
        return;
    }
    
    // Add button animation
    const button = event.target;
    button.textContent = '⚡ Calculating...';
    button.style.transform = 'scale(0.95)';
    
    setTimeout(() => {
        // Calculate similarities
        const cosine = calculator.cosineSimilarity(vectorA, vectorB);
        const pearson = calculator.pearsonCorrelation(vectorA, vectorB);
        const euclidean = calculator.euclideanDistance(vectorA, vectorB);
        
        // Display results with animation
        displayResults(cosine, pearson, euclidean);
        
        // Reset button
        button.textContent = '✅ Calculated!';
        button.style.background = 'linear-gradient(45deg, #10b981, #059669)';
        
        setTimeout(() => {
            button.textContent = '🎯 Calculate All Similarities';
            button.style.background = '';
            button.style.transform = '';
        }, 2000);
    }, 800);
}

// Display results with animations
function displayResults(cosine, pearson, euclidean) {
    const resultsSection = document.getElementById('results');
    resultsSection.classList.add('active');
    
    // Animate cosine result
    animateValue('cosineResult', cosine, 3);
    document.getElementById('cosineInterpretation').textContent = 
        calculator.interpretCosine(cosine);
    
    // Animate pearson result
    setTimeout(() => {
        animateValue('pearsonResult', pearson, 3);
        document.getElementById('pearsonInterpretation').textContent = 
            calculator.interpretPearson(pearson);
    }, 200);
    
    // Animate euclidean result
    setTimeout(() => {
        animateValue('euclideanResult', euclidean, 2);
        document.getElementById('euclideanInterpretation').textContent = 
            calculator.interpretEuclidean(euclidean);
    }, 400);
    
    // Add confetti effect
    createConfettiEffect();
}

// Animate number counting
function animateValue(elementId, finalValue, decimals = 2) {
    const element = document.getElementById(elementId);
    const duration = 1000;
    const steps = 30;
    const increment = finalValue / steps;
    let current = 0;
    let step = 0;
    
    const timer = setInterval(() => {
        step++;
        current += increment;
        
        if (step >= steps) {
            current = finalValue;
            clearInterval(timer);
        }
        
        element.textContent = current.toFixed(decimals);
        
        // Add color based on value
        if (elementId === 'cosineResult' || elementId === 'pearsonResult') {
            if (current >= 0.7) {
                element.style.background = 'linear-gradient(45deg, #10b981, #059669)';
            } else if (current >= 0.4) {
                element.style.background = 'linear-gradient(45deg, #f59e0b, #d97706)';
            } else {
                element.style.background = 'linear-gradient(45deg, #ef4444, #dc2626)';
            }
        } else {
            // Euclidean - lower is better
            if (current <= 2) {
                element.style.background = 'linear-gradient(45deg, #10b981, #059669)';
            } else if (current <= 4) {
                element.style.background = 'linear-gradient(45deg, #f59e0b, #d97706)';
            } else {
                element.style.background = 'linear-gradient(45deg, #ef4444, #dc2626)';
            }
        }
        element.style.webkitBackgroundClip = 'text';
        element.style.webkitTextFillColor = 'transparent';
        element.style.backgroundClip = 'text';
    }, duration / steps);
}

// Load example data
function loadExample(type) {
    const example = calculator.examples[type];
    if (!example) return;
    
    // Animate transition
    const userAInputs = document.querySelectorAll('#userA input');
    const userBInputs = document.querySelectorAll('#userB input');
    
    // Fade out
    userAInputs.forEach(input => {
        input.style.transition = 'all 0.3s ease';
        input.style.opacity = '0';
        input.style.transform = 'translateX(-20px)';
    });
    
    userBInputs.forEach(input => {
        input.style.transition = 'all 0.3s ease';
        input.style.opacity = '0';
        input.style.transform = 'translateX(20px)';
    });
    
    // Update values and fade in
    setTimeout(() => {
        example.userA.forEach((val, idx) => {
            userAInputs[idx].value = val;
            userAInputs[idx].style.opacity = '1';
            userAInputs[idx].style.transform = 'translateX(0)';
        });
        
        example.userB.forEach((val, idx) => {
            userBInputs[idx].value = val;
            userBInputs[idx].style.opacity = '1';
            userBInputs[idx].style.transform = 'translateX(0)';
        });
        
        // Show notification
        showNotification(`✨ Loaded ${example.name} Example!`);
        
        // Auto-calculate after loading
        setTimeout(() => {
            calculateSimilarities();
        }, 500);
    }, 300);
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(45deg, #10b981, #059669);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        font-weight: 700;
        box-shadow: 0 5px 20px rgba(16, 185, 129, 0.4);
        z-index: 10000;
        animation: slideInRight 0.5s ease-out;
    `;
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            0% { opacity: 0; transform: translateX(100px); }
            100% { opacity: 1; transform: translateX(0); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transition = 'all 0.5s ease';
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Confetti effect
function createConfettiEffect() {
    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];
    const confettiCount = 50;
    const container = document.querySelector('.results-section');
    
    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: absolute;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: -10px;
            pointer-events: none;
            animation: confettiFall ${2 + Math.random() * 2}s ease-out forwards;
        `;
        
        container.style.position = 'relative';
        container.appendChild(confetti);
        
        setTimeout(() => confetti.remove(), 4000);
    }
    
    // Add confetti animation if not exists
    if (!document.getElementById('confetti-animation')) {
        const style = document.createElement('style');
        style.id = 'confetti-animation';
        style.textContent = `
            @keyframes confettiFall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(${window.innerHeight}px) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Add input validation
document.addEventListener('DOMContentLoaded', () => {
    const inputs = document.querySelectorAll('.rating-inputs input');
    
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let value = parseFloat(e.target.value);
            
            if (value < 1) e.target.value = 1;
            if (value > 5) e.target.value = 5;
            
            // Add visual feedback
            if (value >= 4) {
                e.target.style.borderColor = '#10b981';
            } else if (value >= 3) {
                e.target.style.borderColor = '#f59e0b';
            } else {
                e.target.style.borderColor = '#ef4444';
            }
        });
        
        // Add focus animation
        input.addEventListener('focus', (e) => {
            e.target.style.transform = 'scale(1.1)';
            e.target.style.boxShadow = '0 0 20px rgba(251, 191, 36, 0.5)';
        });
        
        input.addEventListener('blur', (e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = '';
        });
    });
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            calculateSimilarities();
        }
    });
    
    // Add hover effects to cards
    const cards = document.querySelectorAll('.measure-card, .example-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
    
    // Show welcome message
    setTimeout(() => {
        showNotification('👋 Welcome! Try the calculator or click an example!');
    }, 1000);
});