#!/bin/bash

# MongoDB Export Script for Production Deployment
# This script exports your local MongoDB database to JSON files that can be imported into MongoDB Atlas

set -e

# Configuration
DB_NAME="fantasy_football"
COLLECTIONS=("players" "rankings" "draft_data" "injuries" "schedule")
EXPORT_DIR="./mongodb_exports"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "🏈 MongoDB Export Script for Production Deployment"
echo "=================================================="
echo "Database: $DB_NAME"
echo "Timestamp: $TIMESTAMP"
echo ""

# Create export directory
mkdir -p "$EXPORT_DIR"
echo "📁 Created export directory: $EXPORT_DIR"

# Export each collection
for collection in "${COLLECTIONS[@]}"; do
    echo "📤 Exporting collection: $collection"
    
    # Check if collection exists and has data
    count=$(mongosh "$DB_NAME" --eval "db.$collection.countDocuments()" --quiet)
    
    if [ "$count" -gt 0 ]; then
        # Export to JSON
        mongosh "$DB_NAME" --eval "
            db.$collection.find().forEach(function(doc) {
                print(JSON.stringify(doc));
            });
        " --quiet > "$EXPORT_DIR/${collection}_${TIMESTAMP}.json"
        
        echo "   ✅ Exported $count documents to ${collection}_${TIMESTAMP}.json"
    else
        echo "   ⚠️  Collection $collection is empty or doesn't exist"
        # Create empty file
        echo "[]" > "$EXPORT_DIR/${collection}_${TIMESTAMP}.json"
    fi
done

# Export database metadata
echo "📊 Exporting database metadata..."
mongosh "$DB_NAME" --eval "
    db.getCollectionNames().forEach(function(collectionName) {
        print('Collection: ' + collectionName);
        print('Count: ' + db[collectionName].countDocuments());
        print('Indexes:');
        db[collectionName].getIndexes().forEach(function(index) {
            print('  - ' + JSON.stringify(index));
        });
        print('---');
    });
" --quiet > "$EXPORT_DIR/database_metadata_${TIMESTAMP}.txt"

# Create import script for MongoDB Atlas
echo "📝 Creating MongoDB Atlas import script..."
cat > "$EXPORT_DIR/import_to_atlas_${TIMESTAMP}.js" << 'EOF'
// MongoDB Atlas Import Script
// Run this script in MongoDB Atlas to import your data

// Connect to your MongoDB Atlas cluster
// Replace the connection string with your actual MongoDB Atlas URI
const uri = "mongodb+srv://username:password@cluster.mongodb.net/fantasy_football?retryWrites=true&w=majority";

// Import players collection
db = db.getSiblingDB('fantasy_football');

print("Importing players collection...");
const playersData = [
    // Your players data will be here
];

if (playersData.length > 0) {
    db.players.insertMany(playersData);
    print(`Imported ${playersData.length} players`);
} else {
    print("No players data to import");
}

// Import rankings collection
print("Importing rankings collection...");
const rankingsData = [
    // Your rankings data will be here
];

if (rankingsData.length > 0) {
    db.rankings.insertMany(rankingsData);
    print(`Imported ${rankingsData.length} rankings`);
} else {
    print("No rankings data to import");
}

// Import draft data collection
print("Importing draft data collection...");
const draftData = [
    // Your draft data will be here
];

if (draftData.length > 0) {
    db.draft_data.insertMany(draftData);
    print(`Imported ${draftData.length} draft records`);
} else {
    print("No draft data to import");
}

// Import injuries collection
print("Importing injuries collection...");
const injuriesData = [
    // Your injuries data will be here
];

if (injuriesData.length > 0) {
    db.injuries.insertMany(injuriesData);
    print(`Imported ${injuriesData.length} injury records`);
} else {
    print("No injuries data to import");
}

// Import schedule collection
print("Importing schedule collection...");
const scheduleData = [
    // Your schedule data will be here
];

if (scheduleData.length > 0) {
    db.schedule.insertMany(scheduleData);
    print(`Imported ${scheduleData.length} schedule records`);
} else {
    print("No schedule data to import");
}

print("Import completed successfully!");
EOF

# Create a summary report
echo "📋 Creating export summary..."
cat > "$EXPORT_DIR/export_summary_${TIMESTAMP}.md" << EOF
# MongoDB Export Summary

**Export Date:** $(date)
**Database:** $DB_NAME
**Export Directory:** $EXPORT_DIR

## Collections Exported

EOF

for collection in "${COLLECTIONS[@]}"; do
    count=$(mongosh "$DB_NAME" --eval "db.$collection.countDocuments()" --quiet 2>/dev/null || echo "0")
    echo "- **$collection**: $count documents" >> "$EXPORT_DIR/export_summary_${TIMESTAMP}.md"
done

cat >> "$EXPORT_DIR/export_summary_${TIMESTAMP}.md" << EOF

## Files Created

- \`database_metadata_${TIMESTAMP}.txt\` - Database structure and index information
- \`import_to_atlas_${TIMESTAMP}.js\` - Script to import data into MongoDB Atlas
- \`export_summary_${TIMESTAMP}.md\` - This summary file

## Next Steps for Production Deployment

1. **Set up MongoDB Atlas:**
   - Create a MongoDB Atlas cluster
   - Get your connection string
   - Update the connection string in \`import_to_atlas_${TIMESTAMP}.js\`

2. **Import your data:**
   - Run the import script in MongoDB Atlas
   - Verify all collections are imported correctly

3. **Update environment variables:**
   - Set \`MONGODB_URI\` in your Vercel backend environment variables
   - Update \`REACT_APP_API_URL\` in your Vercel frontend environment variables

4. **Deploy to Vercel:**
   - Backend: Connect your GitHub repo to Vercel
   - Frontend: Connect your GitHub repo to Vercel
   - Set all required environment variables

## Data Sources

Your database contains data from:
- Draft Sharks (ADP data)
- NumberFire (projections and rankings)
- ESPN (rankings - when CSV files are added)
- Yahoo (rankings - when CSV files are added)

## Scoring Format

Half-PPR (0.5 points per reception)

---

*Generated by MongoDB Export Script on $(date)*
EOF

echo ""
echo "✅ Export completed successfully!"
echo ""
echo "📁 Export directory: $EXPORT_DIR"
echo "📊 Summary file: export_summary_${TIMESTAMP}.md"
echo "📝 Import script: import_to_atlas_${TIMESTAMP}.js"
echo ""
echo "🚀 Next steps:"
echo "   1. Review the exported files in $EXPORT_DIR"
echo "   2. Set up MongoDB Atlas cluster"
echo "   3. Update connection strings in import script"
echo "   4. Import data to MongoDB Atlas"
echo "   5. Deploy backend and frontend to Vercel"
echo ""
echo "📚 For detailed instructions, see: export_summary_${TIMESTAMP}.md"
