const fs = require('fs');

// Improved CSV parser that handles quoted fields with commas
function parseCSV(content) {
  const lines = content.split(/\r?\n/).filter(line => line.trim());
  
  if (lines.length === 0) return [];
  
  const headers = parseCSVLine(lines[0]);
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    const values = parseCSVLine(lines[i]);
    
    if (values.length >= headers.length) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = (values[index] || '').trim();
      });
      data.push(row);
    }
  }
  return data;
}

// Handle CSV lines with quoted values (handles escaped quotes)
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

// Merge multiple CSV files together (combines all rows from all files)
function mergeMultipleCSVFiles(contents) {
  if (!contents || contents.length === 0) {
    console.warn('mergeMultipleCSVFiles: No contents provided');
    return [];
  }
  
  let allData = [];
  let headers = null;
  
  contents.forEach((content, index) => {
    if (!content || content.trim().length === 0) {
      console.warn(`mergeMultipleCSVFiles: Content at index ${index} is empty`);
      return;
    }
    
    try {
      const data = parseCSV(content);
      
      if (data.length > 0) {
        // Use headers from first file
        if (headers === null) {
          headers = Object.keys(data[0]);
        }
        
        // Add all rows from this file
        allData = allData.concat(data);
      } else {
        console.warn(`mergeMultipleCSVFiles: File at index ${index} parsed but has no data rows`);
      }
    } catch (error) {
      console.error(`mergeMultipleCSVFiles: Error parsing content at index ${index}:`, error.message);
      // Continue with other files even if one fails
    }
  });
  
  console.log(`mergeMultipleCSVFiles: Merged ${contents.length} files into ${allData.length} total rows`);
  return allData;
}

// Convert data array to CSV string
function convertDataToCSV(data) {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvLines = [headers.join(',')];
  
  data.forEach(row => {
    const values = headers.map(header => {
      const value = row[header] || '';
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    });
    csvLines.push(values.join(','));
  });
  
  return csvLines.join('\n');
}

// Convert to CSV format and write to file
function writeCSV(data, outputPath) {
  if (!data || data.length === 0) {
    throw new Error('No data to write to CSV file');
  }
  
  const csvContent = convertDataToCSV(data);
  if (!csvContent || csvContent.trim().length === 0) {
    throw new Error('Failed to convert data to CSV format');
  }
  
  try {
    fs.writeFileSync(outputPath, csvContent, 'utf-8');
  } catch (error) {
    throw new Error(`Failed to write CSV file: ${error.message}`);
  }
}

// Main merge function
// bonusConfig: Object mapping event_id to bonus behavior
//   - 'highest_rank': bonus = true for highest rank number, false for others
//   - 'none': bonus = false for all winners in this event
//   Example: { '123': 'highest_rank', '456': 'none' }
function mergeExcelFiles(winnerContent, prizesContent, couponsContent, bonusConfig = {}) {
  console.log('🔵 mergeExcelFiles called');
  console.log(`   Winner content length: ${winnerContent ? winnerContent.length : 0}`);
  console.log(`   Prizes content length: ${prizesContent ? prizesContent.length : 0}`);
  console.log(`   Coupons content length: ${couponsContent ? couponsContent.length : 0}`);
  console.log(`   Bonus config:`, bonusConfig);
  
  // Parse all files
  const winners = parseCSV(winnerContent);
  const prizes = parseCSV(prizesContent);
  const coupons = parseCSV(couponsContent);
  
  console.log(`   Parsed winners: ${winners.length}`);
  console.log(`   Parsed prizes: ${prizes.length}`);
  console.log(`   Parsed coupons: ${coupons.length}`);
  
  // Debug: Check column names in parsed data
  if (winners.length > 0) {
    console.log(`   Winner columns:`, Object.keys(winners[0]));
  }
  if (prizes.length > 0) {
    console.log(`   Prize columns:`, Object.keys(prizes[0]));
  }
  if (coupons.length > 0) {
    console.log(`   Coupon columns:`, Object.keys(coupons[0]));
  }
  
  // Create prize lookup map: prize_id -> {prize_amount, prize_rank, event_id}
  const prizeMap = {};
  // Track highest rank per event
  const eventHighestRank = {};
  
  prizes.forEach(prize => {
    const prizeId = String(prize['id'] || prize['Id'] || prize['ID']).trim(); // Convert to string for consistent lookup
    const prizeValue = String(prize['prize'] || prize['Prize']).trim(); // Prize value (Amount) - can be number or "Badge"/"T-shirt"
    const prizeRank = parseInt(prize['prize_rank'] || prize['prize rank'] || prize['Prize Rank']);
    const eventId = prize['event_id'] || prize['event id'] || prize['Event ID'] || prize['eventId'];
    
    // Check if prize value is "Badge" or "T-shirt" (case-insensitive)
    const prizeValueLower = prizeValue.toLowerCase();
    const isBadge = prizeValueLower === 'badge';
    const isTshirt = prizeValueLower === 't-shirt' || 
                     prizeValueLower === 'tshirt' ||
                     prizeValueLower === 't shirt';
    const isBadgeOrTshirt = isBadge || isTshirt;
    
    // Only store prizes with numeric amounts (not Badge/T-shirt)
    if (!isBadgeOrTshirt && !isNaN(prizeValue) && !isNaN(parseInt(prizeValue))) {
      const prizeAmount = parseInt(prizeValue);
      prizeMap[prizeId] = {
        amount: prizeAmount,
        rank: prizeRank,
        eventId: eventId,
        isValid: true,
        isBadge: false
      };
      
      // Track highest rank per event
      if (!eventHighestRank[eventId] || prizeRank > eventHighestRank[eventId]) {
        eventHighestRank[eventId] = prizeRank;
      }
    } else {
      // Mark as invalid (Badge/T-shirt) - will skip winners with this prize_id
      prizeMap[prizeId] = {
        amount: null,
        rank: prizeRank,
        eventId: eventId,
        isValid: false,
        isBadge: isBadge // Track if it's a badge specifically
      };
    }
  });
  
  // Create coupon availability map: {eventId, amount} -> [available_coupon_codes]
  const couponMap = {};
  
  coupons.forEach(coupon => {
    const eventId = coupon['Event ID'] || coupon['event_id'] || coupon['event id'] || coupon['EventID'];
    const amount = parseInt(coupon['Amount'] || coupon['amount']);
    const code = coupon['Gift Card Code'] || coupon['Gift Card Code'] || coupon['gift_card_code'];
    
    const key = `${eventId}_${amount}`;
    if (!couponMap[key]) {
      couponMap[key] = [];
    }
    couponMap[key].push(code);
  });
  
  // Track used coupons to ensure uniqueness
  const usedCoupons = new Set();
  
  // Track statistics per event_id
  const eventStats = {};
  
  // Process each winner
  const outputData = [];
  const badgeWinners = []; // Track badge winners separately
  const errors = [];
  let skippedCount = 0;
  let skippedNoPrizeInfo = 0;
  let skippedBadgeTshirt = 0;
  
  console.log(`📋 Processing ${winners.length} winners...`);
  console.log(`🎁 Prize map has ${Object.keys(prizeMap).length} prizes`);
  console.log(`🎫 Coupon map has ${Object.keys(couponMap).length} coupon groups`);
  
  winners.forEach((winner, index) => {
    // Try multiple column name variations
    const eventId = winner['event_id'] || winner['event id'] || winner['Event ID'] || winner['eventId'] || winner['eventId'] || winner['event_id'];
    const prizeId = winner['prize_id'] || winner['prize id'] || winner['Prize ID'] || winner['prizeId'] || winner['prize_id'];
    const userId = winner['user_id'] || winner['user id'] || winner['User ID'] || winner['userId'] || winner['user_id'];
    const createdAt = winner['created_at'] || winner['created at'] || winner['Created At'] || winner['createdAt'] || winner['created_at'];
    const updatedAt = winner['updated_at'] || winner['updated at'] || winner['Updated At'] || winner['updatedAt'] || winner['updated_at'];
    
    // Debug: Log first winner's keys to see what columns are available
    if (index === 0) {
      console.log(`🔍 First winner keys:`, Object.keys(winner));
      console.log(`🔍 First winner eventId:`, eventId, `prizeId:`, prizeId);
    }
    
    // Get prize information from prizes table
    const prizeIdStr = String(prizeId).trim();
    const prizeInfo = prizeMap[prizeIdStr];
    
    // Initialize event stats if not exists
    if (!eventStats[eventId]) {
      eventStats[eventId] = {
        totalWinners: 0,
        skippedWinners: 0,
        couponsAssigned: 0,
        couponsNotFound: 0
      };
    }
    eventStats[eventId].totalWinners++;
    
    // Skip if prize_id doesn't exist in prizes table
    if (!prizeInfo) {
      skippedCount++;
      skippedNoPrizeInfo++;
      eventStats[eventId].skippedWinners++;
      if (index < 5) { // Log first 5 for debugging
        console.log(`⚠️ Winner ${index + 1}: prize_id ${prizeIdStr} not found in prizes table`);
      }
      return;
    }
    
    // Skip if prize value (Amount) is "Badge" or "T-shirt" (not a numeric coupon amount)
    if (!prizeInfo.isValid || prizeInfo.amount === null) {
      skippedCount++;
      skippedBadgeTshirt++;
      eventStats[eventId].skippedWinners++;
      if (index < 5) { // Log first 5 for debugging
        console.log(`⚠️ Winner ${index + 1}: prize_id ${prizeIdStr} has Badge/T-shirt value`);
      }
      // Track badge winners separately (not T-shirts)
      if (prizeInfo.isBadge) {
        badgeWinners.push({
          user_id: userId,
          event_id: eventId,
          created_at: createdAt,
          prize_id: prizeId
        });
      }
      // Prize has Badge/T-shirt as value - skip coupon assignment
      return;
    }
    
    const prizeAmount = prizeInfo.amount;
    const prizeRank = prizeInfo.rank;
    
    // Determine is_bonus based on event configuration
    // bonusConfig format: { eventId: 'highest_rank' | 'none' }
    // 'highest_rank': bonus = true for highest rank number in this event, false for others
    // 'none': bonus = false for all winners in this event
    // Default: 'highest_rank' if not specified
    const eventBonusMode = bonusConfig[eventId] || bonusConfig[String(eventId)] || 'highest_rank';
    const eventHighestRankValue = eventHighestRank[eventId] || 0;
    
    let isBonus = false;
    if (eventBonusMode === 'highest_rank') {
      // Bonus = true if rank is the highest number for this event
      isBonus = (prizeRank === eventHighestRankValue);
    } else if (eventBonusMode === 'none') {
      // Bonus = false for all winners in this event
      isBonus = false;
    } else {
      // Default to highest_rank behavior
      isBonus = (prizeRank === eventHighestRankValue);
    }
    
    // Find available coupon
    const couponKey = `${eventId}_${prizeAmount}`;
    const availableCoupons = couponMap[couponKey] || [];
    
    // Find an unused coupon
    let couponCode = '';
    for (const coupon of availableCoupons) {
      if (!usedCoupons.has(coupon)) {
        couponCode = coupon;
        usedCoupons.add(coupon);
        break;
      }
    }
    
    if (!couponCode) {
      errors.push(`Row ${index + 2}: No available coupon found for event_id: ${eventId}, amount: ${prizeAmount}, prize_id: ${prizeId}`);
      eventStats[eventId].couponsNotFound++;
    } else {
      eventStats[eventId].couponsAssigned++;
    }
    
    // Create output row
    outputData.push({
      event_id: eventId,
      coupon_code: couponCode,
      prize_id: prizeId,
      user_id: userId,
      is_bonus: isBonus ? 'true' : 'false',
      is_spin: 'true',
      created_at: createdAt,
      updated_at: updatedAt
    });
  });
  
  console.log(`📊 Merge Summary:`);
  console.log(`   - Total winners processed: ${winners.length}`);
  console.log(`   - Winners with output: ${outputData.length}`);
  console.log(`   - Skipped (no prize info): ${skippedNoPrizeInfo}`);
  console.log(`   - Skipped (Badge/T-shirt): ${skippedBadgeTshirt}`);
  console.log(`   - Total skipped: ${skippedCount}`);
  console.log(`   - Coupons assigned: ${usedCoupons.size}`);
  
  return {
    data: outputData,
    badgeWinners: badgeWinners, // Include badge winners for badge CSV generation
    stats: {
      totalWinners: outputData.length,
      totalWinnersProcessed: winners.length,
      skippedWinners: skippedCount,
      skippedNoPrizeInfo: skippedNoPrizeInfo,
      skippedBadgeTshirt: skippedBadgeTshirt,
      badgeWinnersCount: badgeWinners.length,
      couponsAssigned: usedCoupons.size,
      couponsNotFound: errors.filter(e => e.includes('No available coupon')).length,
      eventStats: eventStats, // Add event-wise statistics
      errors: errors
    }
  };
}

// Generate badge CSV file
// badgeWinners: Array of {user_id, event_id, created_at, prize_id}
// badgeConfig: Object with fields {cause_id, badge_id_in_progress, badge_id_achieved, category_id, parameter_completed}
// Defaults: badge_type = "challenge", client_achievement_id = 1, badge_is_completed = true
function generateBadgeCSV(badgeWinners, badgeConfig) {
  if (!badgeWinners || badgeWinners.length === 0) {
    return [];
  }
  
  const defaultBadgeType = 'challenge';
  const defaultClientAchievementId = '1';
  const defaultBadgeIsCompleted = 'true';
  
  const badgeData = badgeWinners.map(badgeWinner => {
    return {
      user_id: badgeWinner.user_id,
      cause_id: badgeConfig.cause_id || '',
      badge_id_in_progress: badgeConfig.badge_id_in_progress || '',
      badge_id_achieved: badgeConfig.badge_id_achieved || '',
      category_id: badgeConfig.category_id || '',
      parameter_completed: badgeConfig.parameter_completed || '',
      achievement_time: badgeWinner.created_at || '',
      badge_type: badgeConfig.badge_type || defaultBadgeType,
      client_achievement_id: badgeConfig.client_achievement_id || defaultClientAchievementId,
      badge_is_completed: badgeConfig.badge_is_completed || defaultBadgeIsCompleted
    };
  });
  
  return badgeData;
}

// Extract badge winners from winner and prize files only
function extractBadgeWinners(winnerContent, prizesContent) {
  console.log('🔵 extractBadgeWinners called');
  console.log(`   Winner content length: ${winnerContent ? winnerContent.length : 0}`);
  console.log(`   Prizes content length: ${prizesContent ? prizesContent.length : 0}`);
  
  // Parse files
  const winners = parseCSV(winnerContent);
  const prizes = parseCSV(prizesContent);
  
  console.log(`   Parsed winners: ${winners.length}`);
  console.log(`   Parsed prizes: ${prizes.length}`);
  
  // Create prize lookup map to identify badge prizes
  const prizeMap = {};
  
  prizes.forEach(prize => {
    const prizeId = String(prize['id'] || prize['Id'] || prize['ID']).trim();
    const prizeValue = String(prize['prize'] || prize['Prize']).trim();
    const eventId = prize['event_id'] || prize['event id'] || prize['Event ID'] || prize['eventId'];
    
    // Check if prize value is "Badge" (case-insensitive)
    const prizeValueLower = prizeValue.toLowerCase();
    const isBadge = prizeValueLower === 'badge';
    
    // Store prize info including whether it's a badge
    prizeMap[prizeId] = {
      isBadge: isBadge,
      eventId: eventId
    };
  });
  
  // Extract badge winners
  const badgeWinners = [];
  
  winners.forEach((winner, index) => {
    const eventId = winner['event_id'] || winner['event id'] || winner['Event ID'] || winner['eventId'] || winner['eventId'] || winner['event_id'];
    const prizeId = winner['prize_id'] || winner['prize id'] || winner['Prize ID'] || winner['prizeId'] || winner['prize_id'];
    const userId = winner['user_id'] || winner['user id'] || winner['User ID'] || winner['userId'] || winner['user_id'];
    const createdAt = winner['created_at'] || winner['created at'] || winner['Created At'] || winner['createdAt'] || winner['created_at'];
    
    const prizeIdStr = String(prizeId).trim();
    const prizeInfo = prizeMap[prizeIdStr];
    
    // If prize is a badge, add to badge winners
    if (prizeInfo && prizeInfo.isBadge) {
      badgeWinners.push({
        user_id: userId,
        event_id: eventId,
        created_at: createdAt,
        prize_id: prizeId
      });
    }
  });
  
  console.log(`✅ Extracted ${badgeWinners.length} badge winners`);
  
  return badgeWinners;
}

module.exports = { mergeExcelFiles, writeCSV, mergeMultipleCSVFiles, convertDataToCSV, generateBadgeCSV, extractBadgeWinners };

