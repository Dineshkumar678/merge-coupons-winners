# Excel Merge Tool

A simple web-based tool to merge winner, prizes, and coupons CSV files into a single output file.

## Features

- 📤 Upload three CSV files (Winner, Prizes, Coupons)
- 🔄 Automatic merging with intelligent mapping
- 📊 Real-time processing statistics
- 📥 Download merged output file
- 🎨 Clean and minimal UI

## Installation

1. Navigate to the project directory:
```bash
cd excel-merge-tool
```

2. Install dependencies:
```bash
npm install
```

## Usage

1. Start the server:
```bash
npm start
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Upload your three files:
   - **Winner File**: CSV file with winner data
   - **Prizes File**: CSV file with prizes data
   - **Coupons File**: CSV file with coupons data

4. Click "Merge Files" and wait for processing

5. Download the merged output file

## Output Format

The merged file contains the following columns:
- `event_id` - Event ID from winner table
- `coupon_code` - Matched coupon code from coupons table
- `prize_id` - Prize ID from winner table
- `user_id` - User ID from winner table
- `is_bonus` - Boolean (true for lowest rank/highest number)
- `is_spin` - Always true
- `created_at` - Creation timestamp
- `updated_at` - Update timestamp

## How It Works

1. Reads all three CSV files
2. Creates lookup maps for prizes and coupons
3. For each winner:
   - Matches prize information by prize_id
   - Finds matching coupon by Amount + Event ID
   - Assigns unique coupon codes (no duplicates)
   - Sets is_bonus based on prize rank (highest rank number = true)
4. Generates output CSV file

## Development

For development with auto-reload:
```bash
npm run dev
```

## Notes

- All uploaded files are automatically cleaned up after processing
- Output files are stored in the `outputs` directory
- The tool handles CSV files with quoted fields and special characters

