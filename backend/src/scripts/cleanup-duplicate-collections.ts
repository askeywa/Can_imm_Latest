/**
 * Cleanup Duplicate Collections Script
 * Removes empty or duplicate collections that are no longer in use
 * 
 * Usage:
 * npx ts-node src/scripts/cleanup-duplicate-collections.ts
 */

import mongoose from 'mongoose';
import { config } from '../config/env.config';
import logger from '../utils/logger';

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
 * Check and clean up duplicate collections
 */
async function cleanupCollections(): Promise<void> {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }

    console.log('🔍 Checking for duplicate collections...\n');

    // Check superadmin (singular) collection
    const collections = await db.listCollections().toArray();
    const superadminSingular = collections.find(c => c.name === 'superadmin');
    const superadminsPlural = collections.find(c => c.name === 'superadmins');

    if (superadminSingular) {
      const superadminCollection = db.collection('superadmin');
      const count = await superadminCollection.countDocuments();
      
      console.log(`📊 Found 'superadmin' collection (singular):`);
      console.log(`   Documents: ${count}`);
      
      if (count === 0) {
        console.log('🗑️  Dropping empty "superadmin" collection...');
        await superadminCollection.drop();
        console.log('✅ Successfully dropped "superadmin" collection\n');
      } else {
        console.log('⚠️  Collection has documents. Not dropping for safety.\n');
        console.log('💡 If you want to migrate data, please do so manually.\n');
      }
    }

    if (superadminsPlural) {
      const superadminsCollection = db.collection('superadmins');
      const count = await superadminsCollection.countDocuments();
      
      console.log(`📊 Found 'superadmins' collection (plural):`);
      console.log(`   Documents: ${count}`);
      console.log('✅ This is the active collection used by the application\n');
    }

    // Summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 Collection Status:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const finalCollections = await db.listCollections().toArray();
    const finalSuperadminSingular = finalCollections.find(c => c.name === 'superadmin');
    const finalSuperadminsPlural = finalCollections.find(c => c.name === 'superadmins');
    
    console.log(`superadmin (singular): ${finalSuperadminSingular ? '❌ EXISTS' : '✅ REMOVED'}`);
    console.log(`superadmins (plural):  ${finalSuperadminsPlural ? '✅ EXISTS (Active)' : '❌ NOT FOUND'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (!finalSuperadminSingular && finalSuperadminsPlural) {
      console.log('✅ Cleanup complete! Only the active "superadmins" collection remains.');
    } else if (finalSuperadminSingular) {
      console.log('⚠️  The "superadmin" collection still exists. It may contain data.');
    }

  } catch (error) {
    logger.error('❌ Error during cleanup', { error });
    throw error;
  }
}

/**
 * Main execution
 */
async function main(): Promise<void> {
  try {
    await connectDB();
    await cleanupCollections();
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

export { cleanupCollections };

