/**
 * Delete All Users Script
 * Removes all users and login details from all 4 dashboards:
 * - Super Admin
 * - Tenant Admin (from Tenant model)
 * - Team Member
 * - Client
 * 
 * WARNING: This script permanently deletes all user data!
 */

import mongoose from 'mongoose';
import { config } from '../config/env.config';
import { SuperAdmin } from '../models/superadmin.model';
import { Tenant } from '../models/tenant.model';
import { TenantTeamMember } from '../models/tenant-team-member.model';
import { User } from '../models/user.model';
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
 * Delete all Super Admin users
 */
async function deleteSuperAdmins(): Promise<number> {
  try {
    const result = await SuperAdmin.deleteMany({});
    logger.info(`✅ Deleted ${result.deletedCount} Super Admin users`);
    return result.deletedCount;
  } catch (error) {
    logger.error('❌ Failed to delete Super Admin users', { error });
    throw error;
  }
}

/**
 * Clear Tenant Admin credentials from all tenants
 */
async function clearTenantAdmins(): Promise<number> {
  try {
    const result = await Tenant.updateMany(
      {},
      {
        $unset: {
          adminEmail: '',
          adminPassword: '',
          adminFirstName: '',
          adminLastName: '',
          adminLastLogin: '',
          adminLoginAttempts: '',
          adminLockUntil: ''
        }
      }
    );
    logger.info(`✅ Cleared Tenant Admin credentials from ${result.modifiedCount} tenants`);
    return result.modifiedCount;
  } catch (error) {
    logger.error('❌ Failed to clear Tenant Admin credentials', { error });
    throw error;
  }
}

/**
 * Delete all Team Member users
 */
async function deleteTeamMembers(): Promise<number> {
  try {
    const result = await TenantTeamMember.deleteMany({});
    logger.info(`✅ Deleted ${result.deletedCount} Team Member users`);
    return result.deletedCount;
  } catch (error) {
    logger.error('❌ Failed to delete Team Member users', { error });
    throw error;
  }
}

/**
 * Delete all Client users
 */
async function deleteClients(): Promise<number> {
  try {
    const result = await User.deleteMany({});
    logger.info(`✅ Deleted ${result.deletedCount} Client users`);
    return result.deletedCount;
  } catch (error) {
    logger.error('❌ Failed to delete Client users', { error });
    throw error;
  }
}

/**
 * Main deletion function
 */
async function deleteAllUsers(): Promise<void> {
  try {
    console.log('🚨 WARNING: This will delete ALL users from all dashboards!');
    console.log('📊 Starting user deletion process...\n');

    // Delete Super Admin users
    console.log('1️⃣  Deleting Super Admin users...');
    const superAdminCount = await deleteSuperAdmins();

    // Clear Tenant Admin credentials
    console.log('2️⃣  Clearing Tenant Admin credentials...');
    const tenantAdminCount = await clearTenantAdmins();

    // Delete Team Member users
    console.log('3️⃣  Deleting Team Member users...');
    const teamMemberCount = await deleteTeamMembers();

    // Delete Client users
    console.log('4️⃣  Deleting Client users...');
    const clientCount = await deleteClients();

    // Summary
    console.log('\n📊 Deletion Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Super Admin users deleted:     ${superAdminCount}`);
    console.log(`Tenant Admin credentials cleared: ${tenantAdminCount}`);
    console.log(`Team Member users deleted:     ${teamMemberCount}`);
    console.log(`Client users deleted:          ${clientCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Total users removed:           ${superAdminCount + teamMemberCount + clientCount}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Verify deletion
    console.log('🔍 Verifying deletion...');
    const remainingSuperAdmins = await SuperAdmin.countDocuments({});
    const remainingTeamMembers = await TenantTeamMember.countDocuments({});
    const remainingClients = await User.countDocuments({});
    
    // Check tenants with admin credentials
    const tenantsWithAdmins = await Tenant.countDocuments({
      adminEmail: { $exists: true, $ne: null }
    });

    console.log('\n✅ Verification Results:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Remaining Super Admins:        ${remainingSuperAdmins}`);
    console.log(`Remaining Team Members:        ${remainingTeamMembers}`);
    console.log(`Remaining Clients:             ${remainingClients}`);
    console.log(`Tenants with admin credentials: ${tenantsWithAdmins}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (remainingSuperAdmins === 0 && 
        remainingTeamMembers === 0 && 
        remainingClients === 0 && 
        tenantsWithAdmins === 0) {
      console.log('✅ SUCCESS: All users and login details have been removed!');
    } else {
      console.log('⚠️  WARNING: Some users may still exist. Please check manually.');
    }

  } catch (error) {
    logger.error('❌ Error during user deletion', { error });
    throw error;
  }
}

/**
 * Main execution
 */
async function main(): Promise<void> {
  try {
    await connectDB();
    await deleteAllUsers();
    await mongoose.disconnect();
    console.log('\n✅ Database connection closed');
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

export { deleteAllUsers, deleteSuperAdmins, deleteTeamMembers, deleteClients, clearTenantAdmins };

