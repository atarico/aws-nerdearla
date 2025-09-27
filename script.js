class MemotestGame {
    constructor() {
        this.gameBoard = document.getElementById('game-board');
        this.timeDisplay = document.getElementById('time');
        this.resetBtn = document.getElementById('reset-btn');
        this.gameStatus = document.getElementById('game-status');
        
        this.awsLogos = [
            { name: 'EC2', emoji: '🖥️' },
            { name: 'S3', emoji: '🪣' },
            { name: 'Lambda', emoji: '⚡' },
            { name: 'RDS', emoji: '🗄️' },
            { name: 'CloudWatch', emoji: '👁️' },
            { name: 'DynamoDB', emoji: '🔗' },
            { name: 'API Gateway', emoji: '🚪' },
            { name: 'CloudFront', emoji: '🌐' }
        ];
        
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.gameStarted = false;
        this.startTime = null;
        this.timerInterval = null;
        
        this.init();
    }
    
    init() {
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.createCards();
        this.renderBoard();
    }
    
    createCards() {
        // Para una matriz 4x4 necesitamos 16 cartas, 8 pares
        this.cards = [];
        
        // Crear 8 pares
        this.awsLogos.forEach((logo, index) => {
            this.cards.push({ id: index * 2, ...logo });
            this.cards.push({ id: index * 2 + 1, ...logo });
        });
        
        this.shuffleCards();
    }
    
    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    
    renderBoard() {
        this.gameBoard.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.cardId = card.id;
            cardElement.dataset.cardName = card.name;
            
            cardElement.innerHTML = `
                <div class="card-face card-back">AWS</div>
                <div class="card-face card-front">
                    <div style="text-align: center;">
                        <div style="font-size: 2rem;">${card.emoji}</div>
                        <div style="font-size: 0.8rem; margin-top: 5px;">${card.name}</div>
                    </div>
                </div>
            `;
            
            cardElement.addEventListener('click', () => this.flipCard(cardElement, card));
            this.gameBoard.appendChild(cardElement);
        });
    }
    
    flipCard(cardElement, card) {
        if (!this.gameStarted) {
            this.startGame();
        }
        
        if (cardElement.classList.contains('flipped') || 
            cardElement.classList.contains('matched') ||
            this.flippedCards.length >= 2) {
            return;
        }
        
        cardElement.classList.add('flipped');
        this.flippedCards.push({ element: cardElement, card });
        
        if (this.flippedCards.length === 2) {
            setTimeout(() => this.checkMatch(), 800);
        }
    }
    
    checkMatch() {
        const [first, second] = this.flippedCards;
        
        if (first.card.name === second.card.name && first.card.id !== second.card.id) {
            // Es un par válido
            first.element.classList.add('matched');
            second.element.classList.add('matched');
            this.matchedPairs++;
            
            if (this.matchedPairs === 8) { // 8 pares en total
                this.endGame();
            }
        } else {
            // No coinciden
            first.element.classList.remove('flipped');
            second.element.classList.remove('flipped');
        }
        
        this.flippedCards = [];
    }
    
    startGame() {
        this.gameStarted = true;
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);
        this.gameStatus.textContent = '¡Encuentra los pares!';
    }
    
    updateTimer() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        this.timeDisplay.textContent = `${minutes}:${seconds}`;
    }
    
    endGame() {
        clearInterval(this.timerInterval);
        const totalTime = Math.floor((Date.now() - this.startTime) / 1000);
        this.gameStatus.innerHTML = `<span class="winner">¡Felicitaciones! Completaste el juego en ${totalTime} segundos</span>`;
    }
    
    resetGame() {
        clearInterval(this.timerInterval);
        this.gameStarted = false;
        this.startTime = null;
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.timeDisplay.textContent = '00:00';
        this.gameStatus.textContent = '';
        
        this.createCards();
        this.renderBoard();
    }
}

// Inicializar el juego cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new MemotestGame();
});