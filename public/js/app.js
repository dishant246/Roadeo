// Main application module
let map;
let roadsLayer;
let roads = [];

// Road type colors
const roadColors = {
    'NH': '#e74c3c',
    'Expressway': '#3498db',
    'SH': '#2ecc71',
    'default': '#9b59b6'
};

// Initialize the application
async function initApp() {
    initMap();
    await loadRoads();
    initSearch();
    hideLoading();
}

// Initialize Leaflet map
function initMap() {
    // Center on India
    map = L.map('map', {
        center: [20.5937, 78.9629],
        zoom: 5,
        minZoom: 4,
        maxZoom: 18
    });

    // Add dark styled tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Initialize roads layer group
    roadsLayer = L.layerGroup().addTo(map);
}

// Load roads from API
async function loadRoads() {
    try {
        const response = await fetch('/api/roads', {
            headers: Auth.getHeaders()
        });

        roads = await response.json();

        // Clear existing roads
        roadsLayer.clearLayers();

        // Add each road to the map
        roads.forEach(road => {
            addRoadToMap(road);
        });

    } catch (error) {
        console.error('Failed to load roads:', error);
    }
}

// Add a road polyline to the map
function addRoadToMap(road) {
    const coords = road.coordinates.coordinates.map(coord => [coord[1], coord[0]]);
    const color = roadColors[road.highway_type] || roadColors.default;

    // Create polyline
    const polyline = L.polyline(coords, {
        color: color,
        weight: 4,
        opacity: 0.8,
        smoothFactor: 1
    });

    // Add hover effect
    polyline.on('mouseover', function () {
        this.setStyle({ weight: 6, opacity: 1 });
    });

    polyline.on('mouseout', function () {
        this.setStyle({ weight: 4, opacity: 0.8 });
    });

    // Add click handler
    polyline.on('click', function () {
        showRoadDetails(road.id);

        // Fit map to this road
        map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
    });

    // Create popup content
    const popupContent = `
        <div style="padding: 12px; min-width: 200px;">
            <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px;">${road.name}</div>
            <div style="font-size: 12px; color: #94a3b8; margin-bottom: 4px;">
                ${road.highway_type} • ${road.length_km} km
            </div>
            <div style="display: flex; align-items: center; gap: 4px; margin-top: 8px;">
                <span style="color: #f59e0b; font-size: 16px;">★</span>
                <span style="font-weight: 600;">${road.avg_rating || 'No ratings'}</span>
                <span style="color: #64748b; font-size: 12px;">(${road.rating_count} reviews)</span>
            </div>
            <div style="font-size: 11px; color: #818cf8; margin-top: 8px; cursor: pointer;">
                Click for details →
            </div>
        </div>
    `;

    polyline.bindPopup(popupContent);

    roadsLayer.addLayer(polyline);
}

// Show road details in sidebar
async function showRoadDetails(roadId) {
    window.currentRoadId = roadId;

    const sidebar = document.getElementById('roadSidebar');
    const detailsContainer = document.getElementById('roadDetails');

    try {
        const response = await fetch(`/api/roads/${roadId}`, {
            headers: Auth.getHeaders()
        });

        const road = await response.json();

        // Format date
        const builtDate = road.built_date ? new Date(road.built_date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }) : 'Unknown';

        // Get road type badge class
        const badgeClass = road.highway_type === 'Expressway' ? 'expressway' :
            road.highway_type === 'NH' ? 'nh' : '';

        detailsContainer.innerHTML = `
            <div class="road-header">
                <span class="road-type-badge ${badgeClass}">${road.highway_type}</span>
                <h2 class="road-name">${road.name}</h2>
                <p class="road-location">${road.state} • ${road.district}</p>
            </div>
            
            <div class="road-stats">
                <div class="stat-card">
                    <div class="stat-value">${road.length_km}</div>
                    <div class="stat-label">Kilometers</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${road.avg_rating || '-'}</div>
                    <div class="stat-label">Avg Rating</div>
                </div>
            </div>
            
            <div class="info-section">
                <h3>Road Information</h3>
                
                <div class="info-item">
                    <div class="info-icon">🏗️</div>
                    <div class="info-content">
                        <div class="info-label">Built By</div>
                        <div class="info-value">${road.builder_company || 'Unknown'}</div>
                    </div>
                </div>
                
                <div class="info-item">
                    <div class="info-icon">📅</div>
                    <div class="info-content">
                        <div class="info-label">Construction Date</div>
                        <div class="info-value">${builtDate}</div>
                    </div>
                </div>
                
                <div class="info-item">
                    <div class="info-icon">📊</div>
                    <div class="info-content">
                        <div class="info-label">Total Reviews</div>
                        <div class="info-value">${road.rating_count} user ratings</div>
                    </div>
                </div>
            </div>
            
            <div class="rating-section">
                <div class="rating-display">
                    <div class="rating-big">${road.avg_rating || '-'}</div>
                    <div class="rating-info">
                        <div class="stars-display">
                            ${Rating.renderStars(road.avg_rating || 0)}
                        </div>
                        <div class="rating-count">${road.rating_count} ratings</div>
                    </div>
                </div>
                
                <div id="ratingInputContainer"></div>
            </div>
        `;

        // Render rating input
        const userRating = road.user_rating ? road.user_rating.rating : 0;
        Rating.renderRatingInput('ratingInputContainer', roadId, userRating);

        // Show sidebar
        sidebar.classList.remove('hidden');
        sidebar.classList.add('active');

    } catch (error) {
        console.error('Failed to load road details:', error);
        detailsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <p style="color: #ef4444;">Failed to load road details</p>
            </div>
        `;
    }
}

// Make showRoadDetails and loadRoads available globally
window.showRoadDetails = showRoadDetails;
window.loadRoads = loadRoads;

// Close sidebar
document.getElementById('closeSidebar').addEventListener('click', () => {
    document.getElementById('roadSidebar').classList.remove('active');
    setTimeout(() => {
        document.getElementById('roadSidebar').classList.add('hidden');
    }, 300);
    window.currentRoadId = null;
});

// Initialize search functionality
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const searchResults = document.getElementById('searchResults');

    let searchTimeout;

    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        const query = searchInput.value.trim();

        if (query.length < 2) {
            searchResults.classList.remove('active');
            return;
        }

        searchTimeout = setTimeout(() => performSearch(query), 300);
    });

    searchBtn.addEventListener('click', () => {
        const query = searchInput.value.trim();
        if (query.length >= 2) {
            performSearch(query);
        }
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value.trim();
            if (query.length >= 2) {
                performSearch(query);
            }
        }
    });

    // Close search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            searchResults.classList.remove('active');
        }
    });
}

async function performSearch(query) {
    const searchResults = document.getElementById('searchResults');

    try {
        // Search roads in database
        const roadsResponse = await fetch(`/api/roads/search?q=${encodeURIComponent(query)}`);
        const matchingRoads = await roadsResponse.json();

        // Also search using Nominatim for locations
        let locationResults = [];
        try {
            const geoResponse = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=3`
            );
            locationResults = await geoResponse.json();
        } catch (e) {
            console.log('Geocoding unavailable');
        }

        // Build results HTML
        let html = '';

        if (matchingRoads.length > 0) {
            html += '<div style="padding: 8px 16px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px;">Roads</div>';
            matchingRoads.forEach(road => {
                html += `
                    <div class="search-result-item" data-type="road" data-id="${road.id}">
                        <h4>🛣️ ${road.name}</h4>
                        <p>${road.state} • ${road.highway_type} • ${road.length_km} km</p>
                    </div>
                `;
            });
        }

        if (locationResults.length > 0) {
            html += '<div style="padding: 8px 16px; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-top: 1px solid rgba(148, 163, 184, 0.2);">Locations</div>';
            locationResults.forEach(loc => {
                html += `
                    <div class="search-result-item" data-type="location" data-lat="${loc.lat}" data-lon="${loc.lon}">
                        <h4>📍 ${loc.display_name.split(',')[0]}</h4>
                        <p>${loc.display_name.split(',').slice(1, 3).join(',')}</p>
                    </div>
                `;
            });
        }

        if (html === '') {
            html = '<div style="padding: 16px; text-align: center; color: #64748b;">No results found</div>';
        }

        searchResults.innerHTML = html;
        searchResults.classList.add('active');

        // Add click handlers
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const type = item.dataset.type;

                if (type === 'road') {
                    const roadId = parseInt(item.dataset.id);
                    showRoadDetails(roadId);

                    // Find and zoom to road
                    const road = roads.find(r => r.id === roadId);
                    if (road) {
                        const coords = road.coordinates.coordinates.map(c => [c[1], c[0]]);
                        map.fitBounds(L.latLngBounds(coords), { padding: [50, 50] });
                    }
                } else if (type === 'location') {
                    const lat = parseFloat(item.dataset.lat);
                    const lon = parseFloat(item.dataset.lon);
                    map.setView([lat, lon], 12);
                }

                searchResults.classList.remove('active');
                document.getElementById('searchInput').value = '';
            });
        });

    } catch (error) {
        console.error('Search failed:', error);
        searchResults.innerHTML = '<div style="padding: 16px; text-align: center; color: #ef4444;">Search failed</div>';
        searchResults.classList.add('active');
    }
}

// Hide loading overlay
function hideLoading() {
    setTimeout(() => {
        document.getElementById('loadingOverlay').classList.add('hidden');
    }, 500);
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initApp);
