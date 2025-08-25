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
