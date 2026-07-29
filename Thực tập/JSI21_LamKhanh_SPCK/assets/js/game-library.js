// Game Library Management System
class GameLibraryManager {
    constructor() {
        this.db = window.firebase.firestore();
        this.currentUser = null;
        this.init();
    }

    init() {
        // Listen for auth state changes
        if (window.authManager) {
            window.authManager.auth.onAuthStateChanged((user) => {
                this.currentUser = user;
                if (user) {
                    this.loadUserGames();
                }
            });
        }
    }

    // Add game to library
    async addGameToLibrary(gameData) {
        if (!this.currentUser) {
            throw new Error('Bạn cần đăng nhập để thêm game');
        }

        try {
            const gameRef = this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameData.id);

            const game = {
                id: gameData.id,
                title: gameData.title,
                genre: gameData.genre || 'Unknown',
                image: gameData.image || 'assets/images/game-01.jpg',
                addedDate: new Date(),
                rating: 0,
                notes: '',
                playTime: 0, // in minutes
                status: 'not-started', // not-started, playing, completed, abandoned
                lastPlayed: null,
                isFavorite: false
            };

            await gameRef.set(game);
            this.showMessage('Đã thêm game vào thư viện!', 'success');
            this.loadUserGames();
            return game;
        } catch (error) {
            console.error('Error adding game:', error);
            this.showMessage('Lỗi khi thêm game: ' + error.message, 'error');
            throw error;
        }
    }

    // Remove game from library
    async removeGameFromLibrary(gameId) {
        if (!this.currentUser) {
            throw new Error('Bạn cần đăng nhập để xóa game');
        }

        try {
            await this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId).delete();
            
            this.showMessage('Đã xóa game khỏi thư viện!', 'success');
            this.loadUserGames();
        } catch (error) {
            console.error('Error removing game:', error);
            this.showMessage('Lỗi khi xóa game: ' + error.message, 'error');
            throw error;
        }
    }

    // Update game rating
    async updateGameRating(gameId, rating) {
        if (!this.currentUser) return;

        try {
            await this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId).update({
                    rating: rating,
                    lastUpdated: new Date()
                });
            
            this.showMessage('Đã cập nhật đánh giá!', 'success');
            this.loadUserGames();
        } catch (error) {
            console.error('Error updating rating:', error);
            this.showMessage('Lỗi khi cập nhật đánh giá: ' + error.message, 'error');
        }
    }

    // Update game notes
    async updateGameNotes(gameId, notes) {
        if (!this.currentUser) return;

        try {
            await this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId).update({
                    notes: notes,
                    lastUpdated: new Date()
                });
            
            this.showMessage('Đã lưu ghi chú!', 'success');
        } catch (error) {
            console.error('Error updating notes:', error);
            this.showMessage('Lỗi khi lưu ghi chú: ' + error.message, 'error');
        }
    }

    // Update game status
    async updateGameStatus(gameId, status) {
        if (!this.currentUser) return;

        try {
            await this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId).update({
                    status: status,
                    lastUpdated: new Date()
                });
            
            this.showMessage('Đã cập nhật trạng thái!', 'success');
            this.loadUserGames();
        } catch (error) {
            console.error('Error updating status:', error);
            this.showMessage('Lỗi khi cập nhật trạng thái: ' + error.message, 'error');
        }
    }

    // Toggle favorite status
    async toggleFavorite(gameId) {
        if (!this.currentUser) return;

        try {
            const gameRef = this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId);
            
            const gameDoc = await gameRef.get();
            const currentFavorite = gameDoc.data().isFavorite || false;
            
            await gameRef.update({
                isFavorite: !currentFavorite,
                lastUpdated: new Date()
            });
            
            this.showMessage(currentFavorite ? 'Đã bỏ yêu thích!' : 'Đã thêm vào yêu thích!', 'success');
            this.loadUserGames();
        } catch (error) {
            console.error('Error toggling favorite:', error);
            this.showMessage('Lỗi khi cập nhật yêu thích: ' + error.message, 'error');
        }
    }

    // Add play time
    async addPlayTime(gameId, minutes) {
        if (!this.currentUser) return;

        try {
            const gameRef = this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').doc(gameId);
            
            const gameDoc = await gameRef.get();
            const currentPlayTime = gameDoc.data().playTime || 0;
            
            await gameRef.update({
                playTime: currentPlayTime + minutes,
                lastPlayed: new Date(),
                lastUpdated: new Date()
            });
            
            this.showMessage(`Đã thêm ${minutes} phút thời gian chơi!`, 'success');
            this.loadUserGames();
        } catch (error) {
            console.error('Error adding play time:', error);
            this.showMessage('Lỗi khi cập nhật thời gian chơi: ' + error.message, 'error');
        }
    }

    // Load user's games
    async loadUserGames() {
        if (!this.currentUser) return [];

        try {
            const snapshot = await this.db.collection('users').doc(this.currentUser.uid)
                .collection('games').orderBy('addedDate', 'desc').get();
            
            const games = [];
            snapshot.forEach(doc => {
                games.push({ id: doc.id, ...doc.data() });
            });
            
            this.renderGameLibrary(games);
            
            // Update stats after loading games
            if (typeof updateGameStats === 'function') {
                updateGameStats();
            }
            
            return games;
        } catch (error) {
            console.error('Error loading games:', error);
            this.showMessage('Lỗi khi tải thư viện game: ' + error.message, 'error');
            return [];
        }
    }

    // Render game library
    renderGameLibrary(games) {
        const container = document.getElementById('game-library-container');
        if (!container) return;

        if (games.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="empty-library">
                        <img src="assets/images/game-01.jpg" alt="Empty Library" style="width: 120px; height: 80px; object-fit: cover; border-radius: 10px; margin-bottom: 20px; opacity: 0.5;">
                        <h4>Thư viện game trống</h4>
                        <p>Bạn chưa có game nào trong thư viện.</p>
                        <button class="main-button" onclick="openAddGameModal()">
                            <a href="#">Thêm game đầu tiên</a>
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        let html = '';
        games.forEach(game => {
            const playTimeHours = Math.floor(game.playTime / 60);
            const playTimeMinutes = game.playTime % 60;
            const playTimeText = playTimeHours > 0 ? 
                `${playTimeHours}h ${playTimeMinutes}m` : 
                `${playTimeMinutes}m`;

            const statusClass = {
                'not-started': 'status-not-started',
                'playing': 'status-playing',
                'completed': 'status-completed',
                'abandoned': 'status-abandoned'
            }[game.status] || 'status-not-started';

            const statusText = {
                'not-started': 'Chưa chơi',
                'playing': 'Đang chơi',
                'completed': 'Hoàn thành',
                'abandoned': 'Bỏ dở'
            }[game.status] || 'Chưa chơi';

            html += `
                <div class="col-lg-4 col-md-6 mb-4">
                    <div class="game-card ${game.isFavorite ? 'favorite' : ''}">
                        <div class="game-image">
                            <img src="${game.image}" alt="${game.title}" class="img-fluid" onerror="this.src='assets/images/game-01.jpg'">
                            <div class="game-overlay">
                                <button class="btn btn-sm btn-primary" onclick="editGame('${game.id}')">
                                    <i class="fa fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-danger" onclick="removeGame('${game.id}')">
                                    <i class="fa fa-trash"></i>
                                </button>
                            </div>
                            <button class="favorite-btn ${game.isFavorite ? 'active' : ''}" 
                                    onclick="toggleFavorite('${game.id}')">
                                <i class="fa fa-heart"></i>
                            </button>
                        </div>
                        <div class="game-info">
                            <h5>${game.title}</h5>
                            <p class="genre">${game.genre}</p>
                            <div class="rating" data-rating="${game.rating}">
                                ${this.renderStars(game.rating)}
                            </div>
                            <div class="game-stats">
                                <span class="status ${statusClass}">${statusText}</span>
                                <span class="play-time" data-time="${game.playTime}"><i class="fa fa-clock"></i> ${playTimeText}</span>
                            </div>
                            ${game.notes ? `<p class="notes">${game.notes}</p>` : ''}
                            <div class="game-actions">
                                <button class="action-btn" onclick="addPlayTime('${game.id}')">
                                    <i class="fa fa-plus"></i> Thêm thời gian
                                </button>
                                <button class="action-btn" onclick="updateStatus('${game.id}', '${game.status === 'playing' ? 'completed' : 'playing'}')">
                                    <i class="fa fa-play"></i> ${game.status === 'playing' ? 'Hoàn thành' : 'Đang chơi'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    // Render star rating
    renderStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fa fa-star filled"></i>';
            } else {
                stars += '<i class="fa fa-star-o"></i>';
            }
        }
        return stars;
    }

    // Show message
    showMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `game-message ${type}`;
        messageDiv.textContent = message;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 3000);
    }

    // Get game statistics
    async getGameStats() {
        if (!this.currentUser) return null;

        try {
            const games = await this.loadUserGames();
            
            const stats = {
                totalGames: games.length,
                totalPlayTime: games.reduce((sum, game) => sum + (game.playTime || 0), 0),
                averageRating: games.length > 0 ? 
                    games.reduce((sum, game) => sum + (game.rating || 0), 0) / games.length : 0,
                favoriteGames: games.filter(game => game.isFavorite).length,
                completedGames: games.filter(game => game.status === 'completed').length,
                playingGames: games.filter(game => game.status === 'playing').length,
                genres: {}
            };

            // Count genres
            games.forEach(game => {
                const genre = game.genre || 'Unknown';
                stats.genres[genre] = (stats.genres[genre] || 0) + 1;
            });

            return stats;
        } catch (error) {
            console.error('Error getting stats:', error);
            return null;
        }
    }
}

// Initialize game library manager
let gameLibraryManager;

document.addEventListener('DOMContentLoaded', function() {
    // Wait for Firebase to be ready
    setTimeout(() => {
        if (window.firebase) {
            gameLibraryManager = new GameLibraryManager();
            window.gameLibraryManager = gameLibraryManager;
        }
    }, 1000);
});

// Global functions for UI interactions
function openAddGameModal() {
    document.getElementById('addGameModal').style.display = 'block';
}

function closeAddGameModal() {
    document.getElementById('addGameModal').style.display = 'none';
    document.getElementById('addGameForm').reset();
}

function editGame(gameId) {
    // Implementation for editing game
    console.log('Edit game:', gameId);
}

function removeGame(gameId) {
    if (confirm('Bạn có chắc muốn xóa game này khỏi thư viện?')) {
        gameLibraryManager.removeGameFromLibrary(gameId);
    }
}

function toggleFavorite(gameId) {
    gameLibraryManager.toggleFavorite(gameId);
}

function updateRating(gameId, rating) {
    gameLibraryManager.updateGameRating(gameId, rating);
}

function updateStatus(gameId, status) {
    gameLibraryManager.updateGameStatus(gameId, status);
}

function addPlayTime(gameId) {
    const minutes = prompt('Nhập số phút chơi:');
    if (minutes && !isNaN(minutes)) {
        gameLibraryManager.addPlayTime(gameId, parseInt(minutes));
    }
} 