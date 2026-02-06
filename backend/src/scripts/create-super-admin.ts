/**
 * Create Super Admin Script
 * Creates a single Super Admin user with specified credentials
 * 
 * Usage:
 * npx ts-node src/scripts/create-super-admin.ts
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '../config/env.config';
import { SuperAdmin } from '../models/superadmin.model';
import logger from '../utils/logger';

/**
 * Super Admin credentials
 */
const SUPER_ADMIN_CREDENTIALS = {
  email: 'Superadmin@system.com',
  password: 'Superadmin@123',
  firstName: 'Super',
  lastName: 'Admin',
  permissions: [
    'manage_tenants',
    'manage_system_settings',
    'view_analytics',
    'manage_billing',
    'view_audit_logs',
    'manage_integrations',
    'system_maintenance'
  ]
};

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
 * Create Super Admin user
 */
async function createSuperAdmin(): Promise<void> {
  try {
    console.log('👑 Creating Super Admin user...\n');
    console.log('📋 Credentials:');
    console.log(`   Email: ${SUPER_ADMIN_CREDENTIALS.email}`);
    console.log(`   Password: ${SUPER_ADMIN_CREDENTIALS.password}`);
    console.log(`   Name: ${SUPER_ADMIN_CREDENTIALS.firstName} ${SUPER_ADMIN_CREDENTIALS.lastName}\n`);

    // Check if Super Admin already exists
    const existingSuperAdmin = await SuperAdmin.findOne({ 
      email: SUPER_ADMIN_CREDENTIALS.email.toLowerCase(),
      deletedAt: null 
    });

    if (existingSuperAdmin) {
      console.log('⚠️  Super Admin with this email already exists!');
      console.log(`   Email: ${existingSuperAdmin.email}`);
      console.log(`   Name: ${existingSuperAdmin.firstName} ${existingSuperAdmin.lastName}`);
      console.log(`   Active: ${existingSuperAdmin.isActive ? 'Yes' : 'No'}\n`);
      
      // Ask if user wants to update password
      console.log('💡 To update the password, delete the existing user first or use a different email.');
      return;
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(
      SUPER_ADMIN_CREDENTIALS.password,
      config.BCRYPT_SALT_ROUNDS
    );

    // Create Super Admin
    console.log('📝 Creating Super Admin record...');
    const superAdmin = await SuperAdmin.create({
      email: SUPER_ADMIN_CREDENTIALS.email,
      password: hashedPassword,
      firstName: SUPER_ADMIN_CREDENTIALS.firstName,
      lastName: SUPER_ADMIN_CREDENTIALS.lastName,
      role: 'super_admin',
      permissions: SUPER_ADMIN_CREDENTIALS.permissions,
      isActive: true,
      loginAttempts: 0,
      profile: {
        timezone: 'UTC',
        language: 'en'
      },
      preferences: {
        theme: 'system',
        dashboard: {
          layout: 'grid',
          widgets: []
        }
      }
    });

    console.log('\n✅ Super Admin created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`ID:          ${superAdmin._id}`);
    console.log(`Email:       ${superAdmin.email}`);
    console.log(`Name:        ${superAdmin.firstName} ${superAdmin.lastName}`);
    console.log(`Role:        ${superAdmin.role}`);
    console.log(`Active:      ${superAdmin.isActive ? 'Yes' : 'No'}`);
    console.log(`Permissions: ${superAdmin.permissions.length} permissions`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Verify creation
    const verifyAdmin = await SuperAdmin.findById(superAdmin._id);
    if (verifyAdmin) {
      console.log('✅ Verification: Super Admin exists in database');
    } else {
      console.log('❌ Verification failed: Super Admin not found');
    }

  } catch (error) {
    logger.error('❌ Error creating Super Admin', { error });
    
    if (error instanceof Error) {
      if (error.message.includes('duplicate key')) {
        console.log('\n❌ Error: A Super Admin with this email already exists!');
      } else {
        console.log(`\n❌ Error: ${error.message}`);
      }
    }
    
    throw error;
  }
}

/**
 * Main execution
 */
async function main(): Promise<void> {
  try {
    await connectDB();
    await createSuperAdmin();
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

export { createSuperAdmin, SUPER_ADMIN_CREDENTIALS };

