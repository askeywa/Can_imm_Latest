/**
 * Delete Collections Data Script
 * Deletes all documents from the following collections:
 * - teammembers
 * - tenant_team_members
 * - tenants
 * - tenantteammembers
 * - users
 * 
 * WARNING: This script permanently deletes all data from these collections!
 * 
 * Usage:
 * npx ts-node src/scripts/delete-collections-data.ts
 */

import mongoose from 'mongoose';
import { config } from '../config/env.config';
import logger from '../utils/logger';

/**
 * Collections to clean
 */
const COLLECTIONS_TO_DELETE = [
  'teammembers',
  'tenant_team_members',
  'tenants',
  'tenantteammembers',
  'users'
];

/**
 * Connect to MongoDB
 */
async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(config.MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
    });
    logger.info('✅ Connected to MongoDB');
  } catch (error) {
    logger.error('❌ Failed to connect to MongoDB', { error });
    process.exit(1);
  }
}

/**
 * Delete all documents from specified collections
 */
async function deleteCollectionsData(): Promise<void> {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }

    console.log('🚨 WARNING: This will delete ALL data from the specified collections!');
    console.log('📊 Starting deletion process...\n');

    const results: { collection: string; deleted: number; exists: boolean }[] = [];

    for (const collectionName of COLLECTIONS_TO_DELETE) {
      try {
        // Check if collection exists
        const collections = await db.listCollections({ name: collectionName }).toArray();
        const collectionExists = collections.length > 0;

        if (!collectionExists) {
          console.log(`⚠️  Collection "${collectionName}" does not exist, skipping...`);
          results.push({ collection: collectionName, deleted: 0, exists: false });
          continue;
        }

        const collection = db.collection(collectionName);
        
        // Get count before deletion
        const countBefore = await collection.countDocuments();
        
        console.log(`🗑️  Deleting from "${collectionName}"...`);
        console.log(`   Documents before: ${countBefore}`);

        // Delete all documents
        const deleteResult = await collection.deleteMany({});
        
        console.log(`   Documents deleted: ${deleteResult.deletedCount}`);
        console.log(`   ✅ Completed\n`);

        results.push({ 
          collection: collectionName, 
          deleted: deleteResult.deletedCount, 
          exists: true 
        });

      } catch (error) {
        logger.error(`❌ Error deleting from collection "${collectionName}"`, { error });
        console.log(`❌ Failed to delete from "${collectionName}": ${error instanceof Error ? error.message : 'Unknown error'}\n`);
        results.push({ collection: collectionName, deleted: 0, exists: false });
      }
    }

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Deletion Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    let totalDeleted = 0;
    for (const result of results) {
      const status = result.exists 
        ? `✅ ${result.deleted} documents deleted`
        : '⚠️  Collection not found';
      console.log(`${result.collection.padEnd(25)}: ${status}`);
      totalDeleted += result.deleted;
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Total documents deleted: ${totalDeleted}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Verify deletion
    console.log('🔍 Verifying deletion...\n');
    for (const collectionName of COLLECTIONS_TO_DELETE) {
      try {
        const collections = await db.listCollections({ name: collectionName }).toArray();
        if (collections.length > 0) {
          const collection = db.collection(collectionName);
          const remainingCount = await collection.countDocuments();
          console.log(`${collectionName.padEnd(25)}: ${remainingCount} documents remaining`);
        } else {
          console.log(`${collectionName.padEnd(25)}: Collection does not exist`);
        }
      } catch (error) {
        console.log(`${collectionName.padEnd(25)}: Error checking`);
      }
    }

    console.log('\n✅ Deletion process completed!');

  } catch (error) {
    logger.error('❌ Error during deletion', { error });
    throw error;
  }
}

/**
 * Main execution
 */
async function main(): Promise<void> {
  try {
    await connectDB();
    await deleteCollectionsData();
    await mongoose.disconnect();
    console.log('✅ Database connection closed');
    console.log('✅ Script completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Script failed', { error });
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

export { deleteCollectionsData, COLLECTIONS_TO_DELETE };

