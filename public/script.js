// File input handlers
document.getElementById('winnerFile').addEventListener('change', function(e) {
    const files = e.target.files;
    if (files.length === 0) {
        document.getElementById('winnerFileName').textContent = 'No files selected';
    } else if (files.length === 1) {
        document.getElementById('winnerFileName').textContent = files[0].name;
    } else {
        document.getElementById('winnerFileName').textContent = `${files.length} files selected: ${Array.from(files).map(f => f.name).join(', ')}`;
    }
});

document.getElementById('prizesFile').addEventListener('change', function(e) {
    const files = e.target.files;
    if (files.length === 0) {
        document.getElementById('prizesFileName').textContent = 'No files selected';
    } else if (files.length === 1) {
        document.getElementById('prizesFileName').textContent = files[0].name;
    } else {
        document.getElementById('prizesFileName').textContent = `${files.length} files selected: ${Array.from(files).map(f => f.name).join(', ')}`;
    }
});

document.getElementById('couponsFile').addEventListener('change', function(e) {
    const files = e.target.files;
    if (files.length === 0) {
        document.getElementById('couponsFileName').textContent = 'No files selected';
    } else if (files.length === 1) {
        document.getElementById('couponsFileName').textContent = files[0].name;
    } else {
        document.getElementById('couponsFileName').textContent = `${files.length} files selected: ${Array.from(files).map(f => f.name).join(', ')}`;
    }
});

// Form submission
document.getElementById('mergeForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous results/errors
    document.getElementById('results').style.display = 'none';
    document.getElementById('error').style.display = 'none';
    
    // Show loading state
    const mergeButton = document.getElementById('mergeButton');
    const buttonText = mergeButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('buttonLoader');
    
    mergeButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    // Get form data - handle multiple files for winners, prizes, and coupons
    const formData = new FormData();
    const winnerFiles = document.getElementById('winnerFile').files;
    const prizesFiles = document.getElementById('prizesFile').files;
    const couponsFiles = document.getElementById('couponsFile').files;
    
    // Append all winner files
    for (let i = 0; i < winnerFiles.length; i++) {
        formData.append('winner', winnerFiles[i]);
    }
    
    // Append all prize files
    for (let i = 0; i < prizesFiles.length; i++) {
        formData.append('prizes', prizesFiles[i]);
    }
    
    // Append all coupon files
    for (let i = 0; i < couponsFiles.length; i++) {
        formData.append('coupons', couponsFiles[i]);
    }
    
    try {
        const response = await fetch('/api/merge', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Show success results - Overall stats
            document.getElementById('winnerFilesCount').textContent = data.stats.winnerFilesCount || 1;
            document.getElementById('prizesFilesCount').textContent = data.stats.prizesFilesCount || 1;
            document.getElementById('couponsFilesCount').textContent = data.stats.couponsFilesCount || 1;
            document.getElementById('totalWinnersProcessed').textContent = data.stats.totalWinnersProcessed || data.stats.totalWinners || 0;
            document.getElementById('totalWinners').textContent = data.stats.totalWinners;
            document.getElementById('skippedWinners').textContent = data.stats.skippedWinners || 0;
            document.getElementById('couponsAssigned').textContent = data.stats.couponsAssigned;
            document.getElementById('couponsNotFound').textContent = data.stats.couponsNotFound;
            
            // Display event-wise statistics
            displayEventStats(data.stats.eventStats || {});
            
            document.getElementById('downloadLink').href = data.downloadUrl;
            document.getElementById('results').style.display = 'block';
            
            // Scroll to results
            document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
        } else {
            // Show error
            document.getElementById('errorMessage').textContent = data.error || 'An error occurred';
            if (data.details) {
                document.getElementById('errorMessage').textContent += ': ' + data.details;
            }
            document.getElementById('error').style.display = 'block';
            document.getElementById('error').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('errorMessage').textContent = 'Network error: ' + error.message;
        document.getElementById('error').style.display = 'block';
        document.getElementById('error').scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Reset button state
        mergeButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

// Function to display event-wise statistics
function displayEventStats(eventStats) {
    const container = document.getElementById('eventStatsContainer');
    container.innerHTML = '';
    
    if (!eventStats || Object.keys(eventStats).length === 0) {
        container.innerHTML = '<p style="color: #666; text-align: center;">No event statistics available</p>';
        return;
    }
    
    // Sort events by event_id
    const sortedEvents = Object.keys(eventStats).sort((a, b) => parseInt(a) - parseInt(b));
    
    sortedEvents.forEach(eventId => {
        const stats = eventStats[eventId];
        const eventBox = document.createElement('div');
        eventBox.className = 'event-stat-box';
        
        eventBox.innerHTML = `
            <h4>🎯 Event ID: ${eventId}</h4>
            <div class="stats">
                <div class="stat-item">
                    <span class="stat-label">Total Winners:</span>
                    <span class="stat-value">${stats.totalWinners || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Skipped:</span>
                    <span class="stat-value">${stats.skippedWinners || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Coupons Assigned:</span>
                    <span class="stat-value">${stats.couponsAssigned || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Coupons Not Found:</span>
                    <span class="stat-value">${stats.couponsNotFound || 0}</span>
                </div>
            </div>
        `;
        
        container.appendChild(eventBox);
    });
}

// Function to display event-wise statistics
function displayEventStats(eventStats) {
    const container = document.getElementById('eventStatsContainer');
    container.innerHTML = '';
    
    if (!eventStats || Object.keys(eventStats).length === 0) {
        container.innerHTML = '<p style="color: #666; text-align: center;">No event statistics available</p>';
        return;
    }
    
    // Sort events by event_id
    const sortedEvents = Object.keys(eventStats).sort((a, b) => parseInt(a) - parseInt(b));
    
    sortedEvents.forEach(eventId => {
        const stats = eventStats[eventId];
        const eventBox = document.createElement('div');
        eventBox.className = 'event-stat-box';
        
        eventBox.innerHTML = `
            <h4>🎯 Event ID: ${eventId}</h4>
            <div class="stats">
                <div class="stat-item">
                    <span class="stat-label">Total Winners:</span>
                    <span class="stat-value">${stats.totalWinners || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Skipped:</span>
                    <span class="stat-value">${stats.skippedWinners || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Coupons Assigned:</span>
                    <span class="stat-value">${stats.couponsAssigned || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Coupons Not Found:</span>
                    <span class="stat-value">${stats.couponsNotFound || 0}</span>
                </div>
            </div>
        `;
        
        container.appendChild(eventBox);
    });
}

