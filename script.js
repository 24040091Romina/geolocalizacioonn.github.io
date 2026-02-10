let map;
let marker;
let userLocationMarker;
let watchId;
let locationCircle;

// Initialize map when mapa section is shown
function initMap() {
    if (!map) {
        map = L.map('map').setView([25.4232, -100.9931], 13);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);

        marker = L.marker([25.4232, -100.9931]).addTo(map)
            .bindPopup('Saltillo, Coahuila - Capital del Estado')
            .openPopup();
        
        // Start tracking user location
        startLocationTracking();
    }
}

// Start real-time location tracking
function startLocationTracking() {
    if ("geolocation" in navigator) {
        // Request initial position
        navigator.geolocation.getCurrentPosition(
            onLocationSuccess,
            onLocationError,
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
        
        // Watch position continuously
        watchId = navigator.geolocation.watchPosition(
            onLocationUpdate,
            onLocationError,
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    } else {
        alert('La geolocalización no está disponible en tu navegador');
    }
}

// Handle initial location success
function onLocationSuccess(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const accuracy = position.coords.accuracy;
    
    // Remove existing user location marker if it exists
    if (userLocationMarker) {
        map.removeLayer(userLocationMarker);
    }
    if (locationCircle) {
        map.removeLayer(locationCircle);
    }
    
    // Create custom icon for user location
    const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: `<div class="pulse-marker">
                <div class="pulse-ring"></div>
                <div class="pulse-dot"></div>
               </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
    
    // Add user location marker
    userLocationMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map)
        .bindPopup(`📍 Tu ubicación actual<br>Precisión: ${Math.round(accuracy)} metros`)
        .openPopup();
    
    // Add accuracy circle
    locationCircle = L.circle([lat, lng], {
        radius: accuracy,
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.1,
        weight: 1
    }).addTo(map);
    
    // Center map on user location
    map.setView([lat, lng], 15);
}

// Handle location updates (when user moves)
function onLocationUpdate(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const accuracy = position.coords.accuracy;
    
    if (userLocationMarker) {
        // Update marker position
        userLocationMarker.setLatLng([lat, lng]);
        userLocationMarker.setPopupContent(`📍 Tu ubicación actual<br>Precisión: ${Math.round(accuracy)} metros`);
        
        // Update accuracy circle
        if (locationCircle) {
            locationCircle.setLatLng([lat, lng]);
            locationCircle.setRadius(accuracy);
        }
        
        // Smoothly pan to new location
        map.panTo([lat, lng], {
            animate: true,
            duration: 1
        });
    } else {
        onLocationSuccess(position);
    }
}

// Handle location errors
function onLocationError(error) {
    let errorMessage = '';
    
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMessage = "Permiso de ubicación denegado. Por favor, permite el acceso a tu ubicación en la configuración del navegador.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage = "Información de ubicación no disponible.";
            break;
        case error.TIMEOUT:
            errorMessage = "La solicitud de ubicación ha excedido el tiempo límite.";
            break;
        default:
            errorMessage = "Error desconocido al obtener la ubicación.";
    }
    
    console.error("Error de geolocalización:", errorMessage);
    alert(errorMessage);
}

// Stop location tracking
function stopLocationTracking() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
}

// Center map on user location
function centerOnUserLocation() {
    if (userLocationMarker) {
        const latLng = userLocationMarker.getLatLng();
        map.setView(latLng, 15, {
            animate: true,
            duration: 1
        });
        userLocationMarker.openPopup();
    } else {
        alert('Tu ubicación no está disponible aún. Por favor, espera un momento.');
    }
}

function setLocation(lat, lng, description) {
    if (marker) {
        map.removeLayer(marker);
    }
    
    map.setView([lat, lng], 13);
    
    marker = L.marker([lat, lng]).addTo(map)
        .bindPopup(description)
        .openPopup();
}

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Hide nav cards
    document.getElementById('navCards').style.display = 'none';
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Initialize map if mapa section
    if (sectionId === 'mapa') {
        setTimeout(initMap, 100);
    } else {
        // Stop tracking when leaving map section
        stopLocationTracking();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHome() {
    // Stop location tracking when going home
    stopLocationTracking();
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show nav cards
    document.getElementById('navCards').style.display = 'grid';
    
    // Scroll to nav cards
    document.getElementById('navCards').scrollIntoView({ behavior: 'smooth' });
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    stopLocationTracking();
});