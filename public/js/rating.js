// Rating module for handling road ratings
const Rating = {
    currentRating: 0,

    async submitRating(roadId, rating, comment) {
        if (!Auth.isLoggedIn()) {
            throw new Error('Please login to submit a rating');
        }

        const response = await fetch('/api/ratings', {
            method: 'POST',
            headers: Auth.getHeaders(),
            body: JSON.stringify({
                road_id: roadId,
                rating: rating,
                comment: comment || null
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to submit rating');
        }

        return result;
    },

    async getRoadRatings(roadId) {
        const response = await fetch(`/api/ratings/road/${roadId}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'Failed to fetch ratings');
        }

        return result;
    },

    renderStars(rating, size = 20) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            const filled = i <= Math.round(rating) ? 'filled' : '';
            stars += `<span class="star ${filled}" style="font-size: ${size}px;">★</span>`;
        }
        return stars;
    },

    renderRatingInput(containerId, roadId, currentUserRating = 0) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!Auth.isLoggedIn()) {
            container.innerHTML = `
                <div class="login-prompt">
                    <p>Login to rate this road</p>
                    <button class="btn btn-primary" onclick="document.getElementById('loginBtn').click()">
                        Login Now
                    </button>
                </div>
            `;
            return;
        }

        this.currentRating = currentUserRating;

        container.innerHTML = `
            <div class="rating-input-section">
                <h4>${currentUserRating ? 'Update Your Rating' : 'Rate This Road'}</h4>
                <div class="stars-input" id="starsInput">
                    ${[1, 2, 3, 4, 5].map(i => `
                        <button type="button" class="star-btn ${i <= this.currentRating ? 'active' : ''}" data-rating="${i}">
                            ★
                        </button>
                    `).join('')}
                </div>
                <textarea id="ratingComment" class="rating-comment" placeholder="Share your experience (optional)"></textarea>
                <button id="submitRatingBtn" class="btn btn-primary btn-block" ${this.currentRating === 0 ? 'disabled' : ''}>
                    ${currentUserRating ? 'Update Rating' : 'Submit Rating'}
                </button>
                <div id="ratingError" class="error-message hidden"></div>
                <div id="ratingSuccess" class="success-message hidden"></div>
            </div>
        `;

        // Add event listeners
        const starsInput = document.getElementById('starsInput');
        const submitBtn = document.getElementById('submitRatingBtn');
        const ratingError = document.getElementById('ratingError');

        starsInput.addEventListener('click', (e) => {
            if (e.target.classList.contains('star-btn')) {
                const newRating = parseInt(e.target.dataset.rating);
                this.currentRating = newRating;

                // Update button states
                starsInput.querySelectorAll('.star-btn').forEach((btn, index) => {
                    btn.classList.toggle('active', index < newRating);
                });

                submitBtn.disabled = false;
            }
        });

        submitBtn.addEventListener('click', async () => {
            if (this.currentRating === 0) return;

            const comment = document.getElementById('ratingComment').value;

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Submitting...';
                ratingError.classList.add('hidden');

                await this.submitRating(roadId, this.currentRating, comment);

                // Refresh road details to show updated rating
                if (window.showRoadDetails) {
                    await window.showRoadDetails(roadId);
                }

                // Refresh map to update road colors/info
                if (window.loadRoads) {
                    await window.loadRoads();
                }

            } catch (error) {
                ratingError.textContent = error.message;
                ratingError.classList.remove('hidden');
                submitBtn.disabled = false;
                submitBtn.textContent = currentUserRating ? 'Update Rating' : 'Submit Rating';
            }
        });
    }
};

// Add success message styles dynamically
const style = document.createElement('style');
style.textContent = `
    .success-message {
        background: rgba(16, 185, 129, 0.1);
        border: 1px solid #10b981;
        border-radius: 10px;
        padding: 12px;
        color: #10b981;
        font-size: 13px;
        margin-top: 12px;
        text-align: center;
    }
`;
document.head.appendChild(style);
