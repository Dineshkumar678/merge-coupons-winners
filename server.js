const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { mergeExcelFiles, writeCSV, mergeMultipleCSVFiles, convertDataToCSV, generateBadgeCSV, extractBadgeWinners } = require('./mergeLogic');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Keep original filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    // Accept CSV and Excel files
    const allowedTypes = /csv|xlsx|xls/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel' || file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed!'));
    }
  }
});

// Serve the dashboard
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload and merge endpoint
app.post('/api/merge', upload.fields([
  { name: 'winner', maxCount: 20 },  // Allow up to 20 winner files
  { name: 'prizes', maxCount: 20 },  // Allow up to 20 prize files
  { name: 'coupons', maxCount: 20 }  // Allow up to 20 coupon files
]), async (req, res) => {
  try {
    // Multer puts text fields in req.body automatically
    // Check if all required files are uploaded
    if (!req.files || !req.files.winner || req.files.winner.length === 0 || 
        !req.files.prizes || req.files.prizes.length === 0 || 
        !req.files.coupons || req.files.coupons.length === 0) {
      return res.status(400).json({ 
        error: 'Please upload at least one winner file, one prizes file, and one coupons file' 
      });
    }

    const winnerFiles = Array.isArray(req.files.winner) ? req.files.winner : [req.files.winner];
    const prizesFiles = Array.isArray(req.files.prizes) ? req.files.prizes : [req.files.prizes];
    const couponsFiles = Array.isArray(req.files.coupons) ? req.files.coupons : [req.files.coupons];

    // Read and merge all winner files
    const winnerContents = winnerFiles.map(file => fs.readFileSync(file.path, 'utf-8'));
    const mergedWinnerContent = mergeMultipleCSVFiles(winnerContents);
    
    // Read and merge all prize files
    const prizesContents = prizesFiles.map(file => fs.readFileSync(file.path, 'utf-8'));
    const mergedPrizesContent = mergeMultipleCSVFiles(prizesContents);
    
    // Read and merge all coupon files
    console.log(`📁 Reading ${couponsFiles.length} coupon file(s)...`);
    const couponsContents = couponsFiles.map(file => fs.readFileSync(file.path, 'utf-8'));
    console.log(`📊 Merging coupon files...`);
    const mergedCouponsContent = mergeMultipleCSVFiles(couponsContents);
    console.log(`✅ Merged coupons: ${mergedCouponsContent.length} rows`);
    
    // Validate merged data
    console.log(`🔍 Validating merged data...`);
    if (!mergedWinnerContent || mergedWinnerContent.length === 0) {
      throw new Error('No winner data found after merging winner files');
    }
    console.log(`✅ Winners: ${mergedWinnerContent.length} rows`);
    
    if (!mergedPrizesContent || mergedPrizesContent.length === 0) {
      throw new Error('No prize data found after merging prize files');
    }
    console.log(`✅ Prizes: ${mergedPrizesContent.length} rows`);
    
    if (!mergedCouponsContent || mergedCouponsContent.length === 0) {
      throw new Error('No coupon data found after merging coupon files');
    }
    console.log(`✅ Coupons: ${mergedCouponsContent.length} rows`);
    
    // Convert merged data back to CSV string format for mergeExcelFiles
    // We need to convert the merged arrays back to CSV strings
    console.log(`🔄 Converting merged data to CSV strings...`);
    console.log(`   Winner data rows: ${mergedWinnerContent.length}`);
    console.log(`   Prizes data rows: ${mergedPrizesContent.length}`);
    console.log(`   Coupons data rows: ${mergedCouponsContent.length}`);
    
    const winnerCSV = convertDataToCSV(mergedWinnerContent);
    const prizesCSV = convertDataToCSV(mergedPrizesContent);
    const couponsCSV = convertDataToCSV(mergedCouponsContent);
    
    console.log(`   Winner CSV length: ${winnerCSV ? winnerCSV.length : 0}`);
    console.log(`   Prizes CSV length: ${prizesCSV ? prizesCSV.length : 0}`);
    console.log(`   Coupons CSV length: ${couponsCSV ? couponsCSV.length : 0}`);
    
    // Validate CSV strings
    if (!winnerCSV || winnerCSV.trim().length === 0) {
      throw new Error('Failed to convert winner data to CSV format');
    }
    if (!prizesCSV || prizesCSV.trim().length === 0) {
      throw new Error('Failed to convert prize data to CSV format');
    }
    if (!couponsCSV || couponsCSV.trim().length === 0) {
      throw new Error('Failed to convert coupon data to CSV format');
    }

    // Get bonus configuration from request (optional)
    // Format: { "eventId": "highest_rank" | "none" }
    // Example: { "123": "highest_rank", "456": "none" }
    let bonusConfig = {};
    if (req.body && req.body.bonusConfig) {
        // If sent as JSON string in FormData, parse it
        if (typeof req.body.bonusConfig === 'string') {
            try {
                bonusConfig = JSON.parse(req.body.bonusConfig);
            } catch (e) {
                console.warn('⚠️ Failed to parse bonusConfig JSON:', e.message);
                bonusConfig = {};
            }
        } else if (typeof req.body.bonusConfig === 'object') {
            // Already an object
            bonusConfig = req.body.bonusConfig;
        }
    }
    if (Object.keys(bonusConfig).length > 0) {
        console.log(`🎯 Bonus configuration:`, bonusConfig);
    } else {
        console.log(`🎯 No bonus configuration provided, using default (highest_rank for all events)`);
    }
    
    // Perform merge
    console.log(`🔄 Starting merge process...`);
    console.log(`   Sample winner CSV (first 200 chars): ${winnerCSV.substring(0, 200)}`);
    console.log(`   Sample prizes CSV (first 200 chars): ${prizesCSV.substring(0, 200)}`);
    console.log(`   Sample coupons CSV (first 200 chars): ${couponsCSV.substring(0, 200)}`);
    
    const result = mergeExcelFiles(winnerCSV, prizesCSV, couponsCSV, bonusConfig);
    console.log(`✅ Merge complete: ${result.data.length} output rows`);
    
    if (result.stats) {
      console.log(`📊 Stats:`, JSON.stringify(result.stats, null, 2));
    }

    // Generate output file
    const outputDir = path.join(__dirname, 'outputs');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputFilename = `merged_output_${Date.now()}.csv`;
    const outputPath = path.join(outputDir, outputFilename);
    
    // Check if we have data to write
    if (!result.data || result.data.length === 0) {
      throw new Error('No data to write - merge resulted in empty dataset');
    }
    
    // Write output file
    console.log(`💾 Writing output file to: ${outputPath}`);
    try {
      writeCSV(result.data, outputPath);
      console.log(`✅ File written successfully`);
    } catch (writeError) {
      console.error('❌ Error in writeCSV:', writeError);
      console.error('Error stack:', writeError.stack);
      throw new Error(`Failed to write output file: ${writeError.message}`);
    }
    
    // Verify file was created
    if (!fs.existsSync(outputPath)) {
      throw new Error(`Output file was not created at: ${outputPath}`);
    }
    
    console.log(`✅ Output file created successfully: ${outputFilename}`);

    // Clean up uploaded files
    winnerFiles.forEach(file => fs.unlinkSync(file.path));
    prizesFiles.forEach(file => fs.unlinkSync(file.path));
    couponsFiles.forEach(file => fs.unlinkSync(file.path));

    // Send response with file and stats
    res.json({
      success: true,
      message: 'Files merged successfully!',
      stats: {
        ...result.stats,
        winnerFilesCount: winnerFiles.length,
        prizesFilesCount: prizesFiles.length,
        couponsFilesCount: couponsFiles.length
      },
      filename: outputFilename,
      downloadUrl: `/api/download/${outputFilename}`,
      badgeWinnersCount: result.badgeWinners ? result.badgeWinners.length : 0,
      hasBadgeWinners: result.badgeWinners && result.badgeWinners.length > 0,
      badgeWinners: result.badgeWinners || [] // Include badge winners for badge CSV generation
    });

  } catch (error) {
    console.error('Merge error:', error);
    res.status(500).json({ 
      error: 'Error processing files', 
      details: error.message 
    });
  }
});

// Download endpoint
app.get('/api/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'outputs', filename);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({ error: 'Error downloading file' });
      }
    });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// Extract badge winners endpoint
app.post('/api/extract-badge-winners', upload.fields([
  { name: 'winner', maxCount: 20 },
  { name: 'prizes', maxCount: 20 }
]), async (req, res) => {
  try {
    // Check if required files are uploaded
    if (!req.files || !req.files.winner || req.files.winner.length === 0 || 
        !req.files.prizes || req.files.prizes.length === 0) {
      return res.status(400).json({ 
        error: 'Please upload at least one winner file and one prizes file' 
      });
    }

    const winnerFiles = Array.isArray(req.files.winner) ? req.files.winner : [req.files.winner];
    const prizesFiles = Array.isArray(req.files.prizes) ? req.files.prizes : [req.files.prizes];

    // Read and merge all winner files
    const winnerContents = winnerFiles.map(file => fs.readFileSync(file.path, 'utf-8'));
    const mergedWinnerContent = mergeMultipleCSVFiles(winnerContents);
    
    // Read and merge all prize files
    const prizesContents = prizesFiles.map(file => fs.readFileSync(file.path, 'utf-8'));
    const mergedPrizesContent = mergeMultipleCSVFiles(prizesContents);
    
    // Convert merged data back to CSV string format
    const winnerCSV = convertDataToCSV(mergedWinnerContent);
    const prizesCSV = convertDataToCSV(mergedPrizesContent);
    
    // Validate CSV strings
    if (!winnerCSV || winnerCSV.trim().length === 0) {
      throw new Error('Failed to convert winner data to CSV format');
    }
    if (!prizesCSV || prizesCSV.trim().length === 0) {
      throw new Error('Failed to convert prize data to CSV format');
    }

    // Extract badge winners
    console.log(`🔄 Extracting badge winners...`);
    const badgeWinners = extractBadgeWinners(winnerCSV, prizesCSV);
    console.log(`✅ Extracted ${badgeWinners.length} badge winners`);

    // Clean up uploaded files
    winnerFiles.forEach(file => fs.unlinkSync(file.path));
    prizesFiles.forEach(file => fs.unlinkSync(file.path));

    // Send response
    res.json({
      success: true,
      message: 'Badge winners extracted successfully!',
      badgeWinners: badgeWinners,
      badgeWinnersCount: badgeWinners.length
    });

  } catch (error) {
    console.error('Extract badge winners error:', error);
    res.status(500).json({ 
      error: 'Error extracting badge winners', 
      details: error.message 
    });
  }
});

// Badge CSV generation endpoint
app.post('/api/generate-badge-csv', async (req, res) => {
  try {
    const { badgeWinners, badgeConfig } = req.body;
    
    if (!badgeWinners || !Array.isArray(badgeWinners) || badgeWinners.length === 0) {
      return res.status(400).json({ 
        error: 'No badge winners provided' 
      });
    }
    
    if (!badgeConfig) {
      return res.status(400).json({ 
        error: 'Badge configuration is required' 
      });
    }
    
    console.log(`🎖️ Generating badge CSV for ${badgeWinners.length} badge winners...`);
    console.log(`   Badge config:`, badgeConfig);
    
    // Generate badge CSV data
    const badgeData = generateBadgeCSV(badgeWinners, badgeConfig);
    
    if (!badgeData || badgeData.length === 0) {
      throw new Error('Failed to generate badge data');
    }
    
    // Generate output file
    const outputDir = path.join(__dirname, 'outputs');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    const outputFilename = `badge_output_${Date.now()}.csv`;
    const outputPath = path.join(outputDir, outputFilename);
    
    // Write output file
    console.log(`💾 Writing badge CSV file to: ${outputPath}`);
    try {
      writeCSV(badgeData, outputPath);
      console.log(`✅ Badge CSV file written successfully`);
    } catch (writeError) {
      console.error('❌ Error in writeCSV:', writeError);
      throw new Error(`Failed to write badge CSV file: ${writeError.message}`);
    }
    
    // Verify file was created
    if (!fs.existsSync(outputPath)) {
      throw new Error(`Badge CSV file was not created at: ${outputPath}`);
    }
    
    // Send response
    res.json({
      success: true,
      message: 'Badge CSV generated successfully!',
      filename: outputFilename,
      downloadUrl: `/api/download/${outputFilename}`,
      badgeCount: badgeData.length
    });
    
  } catch (error) {
    console.error('Badge CSV generation error:', error);
    res.status(500).json({ 
      error: 'Error generating badge CSV', 
      details: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Excel Merge Tool running on http://localhost:${PORT}`);
  console.log(`📁 Open your browser and navigate to the URL above`);
});

