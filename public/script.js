// Tab switching functionality
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', function() {
        const tabName = this.getAttribute('data-tab');
        
        // Remove active class from all tabs and buttons
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        
        // Add active class to clicked button and corresponding content
        this.classList.add('active');
        const tabContent = document.getElementById(tabName + 'Tab');
        if (tabContent) {
            tabContent.classList.add('active');
            tabContent.style.display = 'block';
        }
    });
});

// File input handlers for merge form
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

// Bonus Configuration Functions
function addBonusConfig() {
    const container = document.getElementById('bonusConfigContainer');
    const newItem = document.createElement('div');
    newItem.className = 'bonus-config-item';
    newItem.innerHTML = `
        <input type="text" class="event-id-input" placeholder="Event ID" />
        <select class="bonus-mode-select">
            <option value="highest_rank">Bonus for Highest Rank</option>
            <option value="none">No Bonus (All False)</option>
        </select>
        <button type="button" class="remove-config-btn" onclick="removeBonusConfig(this)">✕</button>
    `;
    container.appendChild(newItem);
    updateRemoveButtons();
}

function removeBonusConfig(button) {
    button.closest('.bonus-config-item').remove();
    updateRemoveButtons();
}

function updateRemoveButtons() {
    const items = document.querySelectorAll('.bonus-config-item');
    items.forEach((item, index) => {
        const removeBtn = item.querySelector('.remove-config-btn');
        if (items.length > 1) {
            removeBtn.style.display = 'inline-block';
        } else {
            removeBtn.style.display = 'none';
        }
    });
}

// Tab switching functionality
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', function() {
        const tabName = this.getAttribute('data-tab');
        
        // Remove active class from all tabs and buttons
        document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            content.style.display = 'none';
        });
        
        // Add active class to clicked button and corresponding content
        this.classList.add('active');
        const tabContent = document.getElementById(tabName + 'Tab');
        if (tabContent) {
            tabContent.classList.add('active');
            tabContent.style.display = 'block';
        }
    });
});

// File input handlers for badge generation form
document.getElementById('badgeWinnerFile').addEventListener('change', function(e) {
    const files = e.target.files;
    if (files.length === 0) {
        document.getElementById('badgeWinnerFileName').textContent = 'No files selected';
    } else if (files.length === 1) {
        document.getElementById('badgeWinnerFileName').textContent = files[0].name;
    } else {
        document.getElementById('badgeWinnerFileName').textContent = `${files.length} files selected: ${Array.from(files).map(f => f.name).join(', ')}`;
    }
});

document.getElementById('badgePrizesFile').addEventListener('change', function(e) {
    const files = e.target.files;
    if (files.length === 0) {
        document.getElementById('badgePrizesFileName').textContent = 'No files selected';
    } else if (files.length === 1) {
        document.getElementById('badgePrizesFileName').textContent = files[0].name;
    } else {
        document.getElementById('badgePrizesFileName').textContent = `${files.length} files selected: ${Array.from(files).map(f => f.name).join(', ')}`;
    }
});

// Extract badge winners button
document.getElementById('extractBadgeButton').addEventListener('click', async function() {
    // Hide previous results/errors
    document.getElementById('badgeConfigSection').style.display = 'none';
    document.getElementById('badgeExtractError').style.display = 'none';
    document.getElementById('standaloneBadgeResults').style.display = 'none';
    document.getElementById('standaloneBadgeError').style.display = 'none';
    
    // Show loading state
    const extractButton = document.getElementById('extractBadgeButton');
    const buttonText = extractButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('extractBadgeLoader');
    
    extractButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    // Get form data
    const formData = new FormData();
    const winnerFiles = document.getElementById('badgeWinnerFile').files;
    const prizesFiles = document.getElementById('badgePrizesFile').files;
    
    if (winnerFiles.length === 0 || prizesFiles.length === 0) {
        document.getElementById('badgeExtractErrorMessage').textContent = 'Please upload winner and prize files';
        document.getElementById('badgeExtractError').style.display = 'block';
        extractButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        return;
    }
    
    // Append all winner files
    for (let i = 0; i < winnerFiles.length; i++) {
        formData.append('winner', winnerFiles[i]);
    }
    
    // Append all prize files
    for (let i = 0; i < prizesFiles.length; i++) {
        formData.append('prizes', prizesFiles[i]);
    }
    
    try {
        const response = await fetch('/api/extract-badge-winners', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Store badge winners
            window.standaloneBadgeWinners = data.badgeWinners || [];
            document.getElementById('standaloneBadgeWinnersCount').textContent = data.badgeWinnersCount || 0;
            
            // Show badge configuration section
            document.getElementById('badgeConfigSection').style.display = 'block';
            document.getElementById('badgeConfigSection').scrollIntoView({ behavior: 'smooth' });
            
            if (data.badgeWinnersCount === 0) {
                document.getElementById('standaloneBadgeErrorMessage').textContent = 'No badge winners found in the uploaded files.';
                document.getElementById('standaloneBadgeError').style.display = 'block';
            }
        } else {
            // Show error
            document.getElementById('badgeExtractErrorMessage').textContent = data.error || 'An error occurred';
            if (data.details) {
                document.getElementById('badgeExtractErrorMessage').textContent += ': ' + data.details;
            }
            document.getElementById('badgeExtractError').style.display = 'block';
            document.getElementById('badgeExtractError').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('badgeExtractErrorMessage').textContent = 'Network error: ' + error.message;
        document.getElementById('badgeExtractError').style.display = 'block';
        document.getElementById('badgeExtractError').scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Reset button state
        extractButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

// Standalone badge form submission
document.getElementById('standaloneBadgeForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous results/errors
    document.getElementById('standaloneBadgeResults').style.display = 'none';
    document.getElementById('standaloneBadgeError').style.display = 'none';
    
    // Check if badge winners are available
    if (!window.standaloneBadgeWinners || window.standaloneBadgeWinners.length === 0) {
        document.getElementById('standaloneBadgeErrorMessage').textContent = 'No badge winners available. Please extract badge winners first.';
        document.getElementById('standaloneBadgeError').style.display = 'block';
        return;
    }
    
    // Show loading state
    const generateButton = document.getElementById('standaloneGenerateBadgeButton');
    const buttonText = generateButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('standaloneBadgeButtonLoader');
    
    generateButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    // Collect badge configuration
    const badgeConfig = {
        cause_id: document.getElementById('standalone_cause_id').value.trim(),
        badge_id_in_progress: document.getElementById('standalone_badge_id_in_progress').value.trim(),
        badge_id_achieved: document.getElementById('standalone_badge_id_achieved').value.trim(),
        category_id: document.getElementById('standalone_category_id').value.trim(),
        parameter_completed: document.getElementById('standalone_parameter_completed').value.trim(),
        badge_type: document.getElementById('standalone_badge_type').value.trim() || 'challenge',
        client_achievement_id: document.getElementById('standalone_client_achievement_id').value.trim() || '1',
        badge_is_completed: document.getElementById('standalone_badge_is_completed').value || 'true'
    };
    
    // Validate required fields (cause_id and category_id are optional)
    if (!badgeConfig.badge_id_in_progress || 
        !badgeConfig.badge_id_achieved || 
        !badgeConfig.parameter_completed) {
        document.getElementById('standaloneBadgeErrorMessage').textContent = 'Please fill in all required fields (marked with *)';
        document.getElementById('standaloneBadgeError').style.display = 'block';
        generateButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        return;
    }
    
    try {
        const response = await fetch('/api/generate-badge-csv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                badgeWinners: window.standaloneBadgeWinners,
                badgeConfig: badgeConfig
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Show success results
            document.getElementById('standaloneBadgeGeneratedCount').textContent = data.badgeCount || window.standaloneBadgeWinners.length;
            document.getElementById('standaloneBadgeDownloadLink').href = data.downloadUrl;
            document.getElementById('standaloneBadgeResults').style.display = 'block';
            
            // Hide previous notification results
            document.getElementById('notificationResults').style.display = 'none';
            document.getElementById('notificationSuccess').style.display = 'none';
            document.getElementById('notificationError').style.display = 'none';
            
            // Scroll to results
            document.getElementById('standaloneBadgeResults').scrollIntoView({ behavior: 'smooth' });
        } else {
            // Show error
            document.getElementById('standaloneBadgeErrorMessage').textContent = data.error || 'An error occurred';
            if (data.details) {
                document.getElementById('standaloneBadgeErrorMessage').textContent += ': ' + data.details;
            }
            document.getElementById('standaloneBadgeError').style.display = 'block';
            document.getElementById('standaloneBadgeError').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('standaloneBadgeErrorMessage').textContent = 'Network error: ' + error.message;
        document.getElementById('standaloneBadgeError').style.display = 'block';
        document.getElementById('standaloneBadgeError').scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Reset button state
        generateButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

// Send notifications to badge achievers
document.getElementById('sendNotificationButton').addEventListener('click', async function() {
    // Hide previous notification results
    document.getElementById('notificationResults').style.display = 'none';
    document.getElementById('notificationSuccess').style.display = 'none';
    document.getElementById('notificationError').style.display = 'none';
    
    // Check if badge winners are available
    if (!window.standaloneBadgeWinners || window.standaloneBadgeWinners.length === 0) {
        document.getElementById('notificationErrorMessage').textContent = 'No badge winners available. Please generate badge CSV first.';
        document.getElementById('notificationError').style.display = 'block';
        document.getElementById('notificationResults').style.display = 'block';
        return;
    }
    
    // Show loading state
    const notificationButton = document.getElementById('sendNotificationButton');
    const buttonText = notificationButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('notificationLoader');
    
    notificationButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    // Extract user_ids from badge winners
    const userIds = window.standaloneBadgeWinners
        .map(winner => {
            const userId = parseInt(winner.user_id);
            return isNaN(userId) ? null : userId;
        })
        .filter(userId => userId !== null);
    
    if (userIds.length === 0) {
        document.getElementById('notificationErrorMessage').textContent = 'No valid user IDs found in badge winners.';
        document.getElementById('notificationError').style.display = 'block';
        document.getElementById('notificationResults').style.display = 'block';
        notificationButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        return;
    }
    
    try {
        // Send notifications in batches to avoid timeout
        const batchSize = 100; // Send 100 user IDs at a time
        let totalSent = 0;
        let totalFailed = 0;
        const errors = [];
        
        for (let i = 0; i < userIds.length; i += batchSize) {
            const batch = userIds.slice(i, i + batchSize);
            
            try {
                // Create AbortController for timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
                
                const response = await fetch('https://services-api.impactrun.com/notification/update-achievement', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_ids: batch
                    }),
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    totalSent += batch.length;
                } else {
                    const data = await response.json().catch(() => ({}));
                    const errorMsg = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: ${errorMsg}`);
                    totalFailed += batch.length;
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: Request timeout (504)`);
                } else {
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: ${error.message}`);
                }
                totalFailed += batch.length;
            }
        }
        
        // Show results
        if (totalSent > 0 && totalFailed === 0) {
            // All successful
            document.getElementById('notificationCount').textContent = totalSent;
            document.getElementById('notificationSuccess').style.display = 'block';
            document.getElementById('notificationResults').style.display = 'block';
        } else if (totalSent > 0 && totalFailed > 0) {
            // Partial success
            document.getElementById('notificationCount').textContent = totalSent;
            document.getElementById('notificationErrorMessage').textContent = 
                `Partially successful: ${totalSent} sent, ${totalFailed} failed. Errors: ${errors.join('; ')}`;
            document.getElementById('notificationError').style.display = 'block';
            document.getElementById('notificationResults').style.display = 'block';
        } else {
            // All failed
            const errorMessage = errors.length > 0 ? errors.join('; ') : 'Failed to send notifications';
            document.getElementById('notificationErrorMessage').textContent = errorMessage;
            document.getElementById('notificationError').style.display = 'block';
            document.getElementById('notificationResults').style.display = 'block';
        }
    } catch (error) {
        console.error('Notification error:', error);
        let errorMsg = 'Network error: ' + error.message;
        if (error.message.includes('timeout') || error.message.includes('504')) {
            errorMsg = 'Request timeout (504). The server took too long to respond. Please try again with fewer users or contact support.';
        }
        document.getElementById('notificationErrorMessage').textContent = errorMsg;
        document.getElementById('notificationError').style.display = 'block';
        document.getElementById('notificationResults').style.display = 'block';
    } finally {
        // Reset button state
        notificationButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

// File input handler for standalone notification badge CSV
document.getElementById('notificationBadgeCsvFile').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('notificationBadgeCsvFileName').textContent = file.name;
    } else {
        document.getElementById('notificationBadgeCsvFileName').textContent = 'No file selected';
    }
});

// Standalone notification form submission
document.getElementById('standaloneNotificationForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous notification results
    document.getElementById('standaloneNotificationResults').style.display = 'none';
    document.getElementById('standaloneNotificationSuccess').style.display = 'none';
    document.getElementById('standaloneNotificationError').style.display = 'none';
    
    // Show loading state
    const notificationButton = document.getElementById('standaloneSendNotificationButton');
    const buttonText = notificationButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('standaloneNotificationLoader');
    
    notificationButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    const fileInput = document.getElementById('notificationBadgeCsvFile');
    const file = fileInput.files[0];
    
    if (!file) {
        document.getElementById('standaloneNotificationErrorMessage').textContent = 'Please select a badge CSV file.';
        document.getElementById('standaloneNotificationError').style.display = 'block';
        document.getElementById('standaloneNotificationResults').style.display = 'block';
        notificationButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        return;
    }
    
    try {
        // Read and parse CSV file
        const fileContent = await readFileAsText(file);
        const lines = fileContent.split(/\r?\n/).filter(line => line.trim());
        
        if (lines.length < 2) {
            throw new Error('CSV file must have at least a header row and one data row');
        }
        
        // Parse header to find user_id column
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        const userIdIndex = headers.findIndex(h => 
            h.toLowerCase() === 'user_id' || 
            h.toLowerCase() === 'userid' || 
            h.toLowerCase() === 'user id'
        );
        
        if (userIdIndex === -1) {
            throw new Error('CSV file must contain a "user_id" column');
        }
        
        // Extract user_ids from CSV
        const userIds = [];
        for (let i = 1; i < lines.length; i++) {
            const values = parseCSVLine(lines[i]);
            if (values.length > userIdIndex) {
                const userId = parseInt(values[userIdIndex].trim().replace(/^"|"$/g, ''));
                if (!isNaN(userId)) {
                    userIds.push(userId);
                }
            }
        }
        
        if (userIds.length === 0) {
            throw new Error('No valid user IDs found in the CSV file');
        }
        
        // Send notifications in batches to avoid timeout
        const batchSize = 100; // Send 100 user IDs at a time
        let totalSent = 0;
        let totalFailed = 0;
        const errors = [];
        
        for (let i = 0; i < userIds.length; i += batchSize) {
            const batch = userIds.slice(i, i + batchSize);
            
            try {
                // Create AbortController for timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
                
                const response = await fetch('https://services-api.impactrun.com/notification/update-achievement', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        user_ids: batch
                    }),
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    totalSent += batch.length;
                } else {
                    const data = await response.json().catch(() => ({}));
                    const errorMsg = data.message || data.error || `HTTP ${response.status}: ${response.statusText}`;
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: ${errorMsg}`);
                    totalFailed += batch.length;
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: Request timeout (504)`);
                } else {
                    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: ${error.message}`);
                }
                totalFailed += batch.length;
            }
        }
        
        // Show results
        if (totalSent > 0 && totalFailed === 0) {
            // All successful
            document.getElementById('standaloneNotificationCount').textContent = totalSent;
            document.getElementById('standaloneNotificationSuccess').style.display = 'block';
            document.getElementById('standaloneNotificationResults').style.display = 'block';
        } else if (totalSent > 0 && totalFailed > 0) {
            // Partial success
            document.getElementById('standaloneNotificationCount').textContent = totalSent;
            document.getElementById('standaloneNotificationErrorMessage').textContent = 
                `Partially successful: ${totalSent} sent, ${totalFailed} failed. Errors: ${errors.join('; ')}`;
            document.getElementById('standaloneNotificationError').style.display = 'block';
            document.getElementById('standaloneNotificationResults').style.display = 'block';
        } else {
            // All failed
            const errorMessage = errors.length > 0 ? errors.join('; ') : 'Failed to send notifications';
            document.getElementById('standaloneNotificationErrorMessage').textContent = errorMessage;
            document.getElementById('standaloneNotificationError').style.display = 'block';
            document.getElementById('standaloneNotificationResults').style.display = 'block';
        }
    } catch (error) {
        console.error('Notification error:', error);
        let errorMsg = error.message || 'Network error: ' + error.message;
        if (error.message && (error.message.includes('timeout') || error.message.includes('504'))) {
            errorMsg = 'Request timeout (504). The server took too long to respond. Please try again with fewer users or contact support.';
        }
        document.getElementById('standaloneNotificationErrorMessage').textContent = errorMsg;
        document.getElementById('standaloneNotificationError').style.display = 'block';
        document.getElementById('standaloneNotificationResults').style.display = 'block';
    } finally {
        // Reset button state
        notificationButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

// Helper function to read file as text
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
}

// Helper function to parse CSV line (handles quoted values)
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
}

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
    
    // Collect bonus configuration
    const bonusConfig = {};
    const configItems = document.querySelectorAll('.bonus-config-item');
    configItems.forEach(item => {
        const eventId = item.querySelector('.event-id-input').value.trim();
        const bonusMode = item.querySelector('.bonus-mode-select').value;
        if (eventId) {
            bonusConfig[eventId] = bonusMode;
        }
    });
    
    // Append bonus config as JSON string (will be parsed on server)
    if (Object.keys(bonusConfig).length > 0) {
        formData.append('bonusConfig', JSON.stringify(bonusConfig));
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
            
            // Handle badge winners section
            if (data.hasBadgeWinners && data.badgeWinnersCount > 0) {
                // Store badge winners for badge CSV generation
                window.badgeWinners = data.badgeWinners || [];
                document.getElementById('badgeWinnersCount').textContent = data.badgeWinnersCount;
                document.getElementById('badgeSection').style.display = 'block';
            } else {
                document.getElementById('badgeSection').style.display = 'none';
                window.badgeWinners = [];
            }
            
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

// Badge form submission
document.getElementById('badgeForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Hide previous results/errors
    document.getElementById('badgeResults').style.display = 'none';
    document.getElementById('badgeError').style.display = 'none';
    
    // Check if badge winners are available
    if (!window.badgeWinners || window.badgeWinners.length === 0) {
        document.getElementById('badgeErrorMessage').textContent = 'No badge winners available. Please merge files first.';
        document.getElementById('badgeError').style.display = 'block';
        return;
    }
    
    // Show loading state
    const generateButton = document.getElementById('generateBadgeButton');
    const buttonText = generateButton.querySelector('.button-text');
    const buttonLoader = document.getElementById('badgeButtonLoader');
    
    generateButton.disabled = true;
    buttonText.style.display = 'none';
    buttonLoader.style.display = 'inline-block';
    
    // Collect badge configuration
    const badgeConfig = {
        cause_id: document.getElementById('cause_id').value.trim(),
        badge_id_in_progress: document.getElementById('badge_id_in_progress').value.trim(),
        badge_id_achieved: document.getElementById('badge_id_achieved').value.trim(),
        category_id: document.getElementById('category_id').value.trim(),
        parameter_completed: document.getElementById('parameter_completed').value.trim(),
        badge_type: document.getElementById('badge_type').value.trim() || 'challenge',
        client_achievement_id: document.getElementById('client_achievement_id').value.trim() || '1',
        badge_is_completed: document.getElementById('badge_is_completed').value || 'true'
    };
    
    // Validate required fields (cause_id and category_id are optional)
    if (!badgeConfig.badge_id_in_progress || 
        !badgeConfig.badge_id_achieved || 
        !badgeConfig.parameter_completed) {
        document.getElementById('badgeErrorMessage').textContent = 'Please fill in all required fields (marked with *)';
        document.getElementById('badgeError').style.display = 'block';
        generateButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
        return;
    }
    
    try {
        const response = await fetch('/api/generate-badge-csv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                badgeWinners: window.badgeWinners,
                badgeConfig: badgeConfig
            })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            // Show success results
            document.getElementById('badgeGeneratedCount').textContent = data.badgeCount || window.badgeWinners.length;
            document.getElementById('badgeDownloadLink').href = data.downloadUrl;
            document.getElementById('badgeResults').style.display = 'block';
            
            // Scroll to results
            document.getElementById('badgeResults').scrollIntoView({ behavior: 'smooth' });
        } else {
            // Show error
            document.getElementById('badgeErrorMessage').textContent = data.error || 'An error occurred';
            if (data.details) {
                document.getElementById('badgeErrorMessage').textContent += ': ' + data.details;
            }
            document.getElementById('badgeError').style.display = 'block';
            document.getElementById('badgeError').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('badgeErrorMessage').textContent = 'Network error: ' + error.message;
        document.getElementById('badgeError').style.display = 'block';
        document.getElementById('badgeError').scrollIntoView({ behavior: 'smooth' });
    } finally {
        // Reset button state
        generateButton.disabled = false;
        buttonText.style.display = 'inline';
        buttonLoader.style.display = 'none';
    }
});

