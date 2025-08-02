class SoapSlideGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'start'; // 'start', 'playing', 'gameOver'
        
        // Game settings
        this.gridSize = 25;
        this.gameSpeed = 200; // milliseconds between moves (slower = more relaxing)
        this.score = 0;
        this.highScore = localStorage.getItem('soapSlideHighScore') || 0;
        
        // Soap snake
        this.soap = [
            { x: 10, y: 10 }
        ];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        
        // Game objects
        this.bubbles = [];
        this.dirtySpots = [];
        this.particles = [];
        this.tiles = [];
        
        // Timing
        this.lastMoveTime = 0;
        this.animationTime = 0;
        
        // Controls
        this.keys = {};
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        this.init();
    }
    
    init() {
        this.resizeCanvas();
        this.setupEventListeners();
        this.generateTiles();
        this.spawnBubble();
        this.spawnDirtySpots();
        this.updateUI();
        this.gameLoop();
    }
    
    resizeCanvas() {
        const container = document.querySelector('.game-container');
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        // Calculate grid dimensions
        this.gridWidth = Math.floor(this.canvas.width / this.gridSize);
        this.gridHeight = Math.floor(this.canvas.height / this.gridSize);
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (this.gameState !== 'playing') return;
            
            switch(e.code) {
                case 'ArrowUp':
                case 'KeyW':
                    if (this.direction.y !== 1) {
                        this.nextDirection = { x: 0, y: -1 };
                    }
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    if (this.direction.y !== -1) {
                        this.nextDirection = { x: 0, y: 1 };
                    }
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    if (this.direction.x !== 1) {
                        this.nextDirection = { x: -1, y: 0 };
                    }
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    if (this.direction.x !== -1) {
                        this.nextDirection = { x: 1, y: 0 };
                    }
                    break;
            }
        });
        
        // Touch controls
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchStartX = e.touches[0].clientX;
            this.touchStartY = e.touches[0].clientY;
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (this.gameState !== 'playing') return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const deltaX = touchEndX - this.touchStartX;
            const deltaY = touchEndY - this.touchStartY;
            
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Horizontal swipe
                if (deltaX > 30 && this.direction.x !== -1) {
                    this.nextDirection = { x: 1, y: 0 };
                } else if (deltaX < -30 && this.direction.x !== 1) {
                    this.nextDirection = { x: -1, y: 0 };
                }
            } else {
                // Vertical swipe
                if (deltaY > 30 && this.direction.y !== -1) {
                    this.nextDirection = { x: 0, y: 1 };
                } else if (deltaY < -30 && this.direction.y !== 1) {
                    this.nextDirection = { x: 0, y: -1 };
                }
            }
        });
        
        // Button controls
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.startGame());
        document.getElementById('upBtn').addEventListener('click', () => {
            if (this.direction.y !== 1) this.nextDirection = { x: 0, y: -1 };
        });
        document.getElementById('downBtn').addEventListener('click', () => {
            if (this.direction.y !== -1) this.nextDirection = { x: 0, y: 1 };
        });
        document.getElementById('leftBtn').addEventListener('click', () => {
            if (this.direction.x !== 1) this.nextDirection = { x: -1, y: 0 };
        });
        document.getElementById('rightBtn').addEventListener('click', () => {
            if (this.direction.x !== -1) this.nextDirection = { x: 1, y: 0 };
        });
        
        // Window resize
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.soap = [{ x: Math.floor(this.gridWidth / 2), y: Math.floor(this.gridHeight / 2) }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.bubbles = [];
        this.dirtySpots = [];
        this.particles = [];
        
        this.spawnBubble();
        this.spawnDirtySpots();
        
        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('gameOverScreen').style.display = 'none';
        
        this.updateUI();
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('soapSlideHighScore', this.highScore);
        }
        
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-high-score').textContent = this.highScore;
        document.getElementById('gameOverScreen').style.display = 'flex';
        
        this.updateUI();
    }
    
    updateUI() {
        document.getElementById('current-score').textContent = this.score;
        document.getElementById('high-score').textContent = this.highScore;
    }
    
    generateTiles() {
        this.tiles = [];
        for (let x = 0; x < this.gridWidth; x++) {
            for (let y = 0; y < this.gridHeight; y++) {
                this.tiles.push({
                    x: x,
                    y: y,
                    brightness: 0.9 + Math.random() * 0.1
                });
            }
        }
    }
    
    spawnBubble() {
        let validPosition = false;
        let bubble;
        
        while (!validPosition) {
            bubble = {
                x: Math.floor(Math.random() * this.gridWidth),
                y: Math.floor(Math.random() * this.gridHeight),
                size: 0.7 + Math.random() * 0.3,
                shimmer: Math.random() * Math.PI * 2
            };
            
            validPosition = !this.isPositionOccupied(bubble.x, bubble.y);
        }
        
        this.bubbles = [bubble]; // Only one bubble at a time for relaxed gameplay
    }
    
    spawnDirtySpots() {
        this.dirtySpots = [];
        const numSpots = Math.min(5, Math.floor(this.gridWidth * this.gridHeight * 0.02));
        
        for (let i = 0; i < numSpots; i++) {
            let validPosition = false;
            let spot;
            
            while (!validPosition) {
                spot = {
                    x: Math.floor(Math.random() * this.gridWidth),
                    y: Math.floor(Math.random() * this.gridHeight),
                    size: 0.6 + Math.random() * 0.4
                };
                
                validPosition = !this.isPositionOccupied(spot.x, spot.y);
            }
            
            this.dirtySpots.push(spot);
        }
    }
    
    isPositionOccupied(x, y) {
        // Check if position is occupied by soap
        for (let segment of this.soap) {
            if (segment.x === x && segment.y === y) {
                return true;
            }
        }
        
        // Check if position is occupied by bubble
        for (let bubble of this.bubbles) {
            if (bubble.x === x && bubble.y === y) {
                return true;
            }
        }
        
        // Check if position is occupied by dirty spot
        for (let spot of this.dirtySpots) {
            if (spot.x === x && spot.y === y) {
                return true;
            }
        }
        
        return false;
    }
    
    createParticles(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x * this.gridSize + this.gridSize / 2,
                y: y * this.gridSize + this.gridSize / 2,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 1,
                decay: 0.02,
                color: color,
                size: Math.random() * 4 + 2
            });
        }
    }
    
    update(currentTime) {
        if (this.gameState !== 'playing') return;
        
        // Update animation time
        this.animationTime = currentTime * 0.001;
        
        // Move soap at regular intervals
        if (currentTime - this.lastMoveTime > this.gameSpeed) {
            this.moveSoap();
            this.lastMoveTime = currentTime;
        }
        
        // Update particles
        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.vx *= 0.98; // friction
            particle.vy *= 0.98;
            
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });
    }
    
    moveSoap() {
        // Update direction
        this.direction = { ...this.nextDirection };
        
        // Calculate new head position
        const head = { ...this.soap[0] };
        head.x += this.direction.x;
        head.y += this.direction.y;
        
        // Check wall collision
        if (head.x < 0 || head.x >= this.gridWidth || head.y < 0 || head.y >= this.gridHeight) {
            this.gameOver();
            return;
        }
        
        // Check self collision
        for (let segment of this.soap) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        // Check dirty spot collision
        for (let spot of this.dirtySpots) {
            if (head.x === spot.x && head.y === spot.y) {
                this.gameOver();
                return;
            }
        }
        
        // Add new head
        this.soap.unshift(head);
        
        // Check bubble collision
        let bubbleEaten = false;
        this.bubbles.forEach((bubble, index) => {
            if (head.x === bubble.x && head.y === bubble.y) {
                this.score++;
                this.createParticles(bubble.x, bubble.y, '#20c997', 12);
                this.bubbles.splice(index, 1);
                bubbleEaten = true;
                this.updateUI();
            }
        });
        
        // If no bubble eaten, remove tail (soap doesn't grow)
        if (!bubbleEaten) {
            this.soap.pop();
        }
        
        // Spawn new bubble if needed
        if (this.bubbles.length === 0) {
            this.spawnBubble();
        }
    }
    
    drawTiles() {
        for (let tile of this.tiles) {
            const x = tile.x * this.gridSize;
            const y = tile.y * this.gridSize;
            
            this.ctx.fillStyle = `rgba(248, 249, 250, ${tile.brightness})`;
            this.ctx.fillRect(x, y, this.gridSize, this.gridSize);
            
            // Subtle tile borders
            this.ctx.strokeStyle = 'rgba(222, 226, 230, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(x, y, this.gridSize, this.gridSize);
        }
    }
    
    drawSoap() {
        this.soap.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            // Soap shimmer effect
            const shimmer = 0.9 + Math.sin(this.animationTime * 2 + index * 0.5) * 0.1;
            
            if (index === 0) {
                // Head - brighter and slightly larger
                this.ctx.fillStyle = `rgba(32, 201, 151, ${shimmer})`;
                this.ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
                
                // Head highlight
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
                this.ctx.fillRect(x + 4, y + 4, this.gridSize - 12, this.gridSize - 12);
            } else {
                // Body segments - soap lather trail
                const alpha = Math.max(0.3, 1 - (index * 0.1));
                this.ctx.fillStyle = `rgba(32, 201, 151, ${alpha * shimmer})`;
                this.ctx.fillRect(x + 3, y + 3, this.gridSize - 6, this.gridSize - 6);
                
                // Lather bubbles
                this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
                this.ctx.beginPath();
                this.ctx.arc(x + this.gridSize / 2, y + this.gridSize / 2, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        });
    }
    
    drawBubbles() {
        this.bubbles.forEach(bubble => {
            const x = bubble.x * this.gridSize + this.gridSize / 2;
            const y = bubble.y * this.gridSize + this.gridSize / 2;
            const radius = (this.gridSize / 3) * bubble.size;
            
            // Bubble float animation
            const float = Math.sin(this.animationTime * 3 + bubble.shimmer) * 2;
            
            // Main bubble
            this.ctx.fillStyle = 'rgba(135, 206, 235, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(x, y + float, radius, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Bubble highlight
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            this.ctx.beginPath();
            this.ctx.arc(x - radius * 0.3, y + float - radius * 0.3, radius * 0.4, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Bubble shimmer
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y + float, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        });
    }
    
    drawDirtySpots() {
        this.dirtySpots.forEach(spot => {
            const x = spot.x * this.gridSize;
            const y = spot.y * this.gridSize;
            const size = this.gridSize * spot.size;
            const centerX = x + this.gridSize / 2;
            const centerY = y + this.gridSize / 2;
            
            // Dirty spot - brownish color
            this.ctx.fillStyle = 'rgba(101, 67, 33, 0.7)';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Darker center
            this.ctx.fillStyle = 'rgba(101, 67, 33, 0.9)';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, size / 4, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawTiles();
        this.drawDirtySpots();
        this.drawBubbles();
        this.drawSoap();
        this.drawParticles();
    }
    
    gameLoop(currentTime = 0) {
        this.update(currentTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SoapSlideGame();
});
