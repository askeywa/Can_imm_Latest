/**
 * Migration Script: Add userType field to existing User documents
 * 
 * This script adds the userType field to all existing User documents in the database.
 * Since the User model represents clients, all existing users will be set to 'client' type.
 * 
 * Run this script once after deploying the updated User model with userType field.
 */

const mongoose = require('mongoose');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const config = {
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/canadian-immigration'
};

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

// User Schema (simplified for migration)
const userSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'TenantTeamMember' },
  userType: { 
    type: String, 
    enum: ['client', 'team_member', 'tenant_admin', 'super_admin'],
    default: 'client'
  },
  email: String,
  firstName: String,
  lastName: String,
  status: String,
  emailVerified: Boolean,
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date
}, { collection: 'users' });

const User = mongoose.model('User', userSchema);

async function addUserTypeField() {
  try {
    console.log('🔄 Starting userType field migration...');
    
    // Find all users that don't have userType field
    const usersWithoutUserType = await User.find({ 
      userType: { $exists: false },
      deletedAt: null 
    });
    
    console.log(`📊 Found ${usersWithoutUserType.length} users without userType field`);
    
    if (usersWithoutUserType.length === 0) {
      console.log('✅ All users already have userType field');
      return;
    }
    
    // Update all users to have userType: 'client'
    const updateResult = await User.updateMany(
      { userType: { $exists: false }, deletedAt: null },
      { $set: { userType: 'client' } }
    );
    
    console.log(`✅ Updated ${updateResult.modifiedCount} users with userType: 'client'`);
    
    // Verify the update
    const remainingUsers = await User.find({ 
      userType: { $exists: false },
      deletedAt: null 
    });
    
    if (remainingUsers.length === 0) {
      console.log('✅ Migration completed successfully - all users now have userType field');
    } else {
      console.log(`⚠️  Warning: ${remainingUsers.length} users still missing userType field`);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

async function main() {
  try {
    await connectDB();
    await addUserTypeField();
    console.log('🎉 Migration completed successfully');
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

// Run the migration
if (require.main === module) {
  main();
}

module.exports = { addUserTypeField };
