import mongoose, { Schema } from 'mongoose';
import { IBaseModel, baseSchemaOptions, softDeletePlugin } from './base.model';
import { config } from '../config/env.config';

/**
 * User Model Interface
 * Represents a client (end user) in the RCIC system
 */
export interface IUser extends IBaseModel {
  tenantId: mongoose.Types.ObjectId; // REQUIRED - clients belong to one tenant
  assignedTo?: mongoose.Types.ObjectId; // team member who handles this client
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  emailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  lastLogin?: Date;
  loginAttempts: number;
  lockUntil?: Date;
  profile: {
    avatar?: string;
    phone?: string;
    timezone?: string;
    language?: string;
    dateFormat?: string;
    dateOfBirth?: Date;
    nationality?: string;
    address?: string;
    emergencyContact?: {
      name: string;
      phone: string;
      relationship: string;
    };
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    // Personal Info form data
    personalInfo?: {
      hasOtherNames?: boolean;
      otherFirstName?: string;
      otherLastName?: string;
      sex?: string;
      placeOfBirth?: string;
      countryOfBirth?: string;
      citizenship?: string;
      currentResidence?: {
        country?: string;
        status?: string;
        other?: string;
        from?: string;
        to?: string;
      };
      applyingFrom?: {
        sameAsResidence?: boolean;
        country?: string;
        status?: string;
        other?: string;
        from?: string;
        to?: string;
      };
      maritalStatus?: {
        status?: string;
        dateOfMarriage?: string;
        spouseName?: {
          familyName?: string;
          givenName?: string;
        };
      };
      previousMaritalStatus?: {
        hasPrevious?: boolean;
        spouseName?: {
          familyName?: string;
          givenName?: string;
        };
        dateOfBirth?: string;
        typeOfRelationship?: string;
        from?: string;
        to?: string;
      };
      languages?: {
        nativeLanguage?: string;
        communicateIn?: string;
        mostAtEase?: string;
        takenTest?: boolean;
        englishTest?: {
          testType?: string;
          listening?: string;
          reading?: string;
          writing?: string;
          speaking?: string;
        };
        frenchTest?: {
          testType?: string;
          listening?: string;
          reading?: string;
          writing?: string;
          speaking?: string;
        };
      };
      passport?: {
        passportNumber?: string;
        countryOfIssue?: string;
        issueDate?: string;
        expiryDate?: string;
        taiwanPassport?: boolean;
        israeliPassport?: boolean;
      };
      nationalId?: {
        hasDocument?: boolean;
        documentNumber?: string;
        countryOfIssue?: string;
        issueDate?: string;
        expiryDate?: string;
      };
      usPrCard?: {
        hasCard?: boolean;
      };
      contactInfo?: {
        telephone?: {
          number?: string;
          type?: string;
        };
        alternateTelephone?: {
          number?: string;
          type?: string;
        };
        fax?: {
          number?: string;
          type?: string;
        };
        email?: string;
      };
    };
    // Education data
    educationData?: {
      hasPostSecondaryEducation?: boolean;
      educationRecords?: Array<{
        id: string;
        fromYear: string;
        fromMonth: string;
        toYear: string;
        toMonth: string;
        levelOfEducation: string;
        fieldOfStudy: string;
        city: string;
        schoolName: string;
        country: string;
        province: string;
      }>;
      applications?: Array<{
        id: string;
        title: string;
        records: Array<{
          id: string;
          fromYear: string;
          fromMonth: string;
          toYear: string;
          toMonth: string;
          levelOfEducation: string;
          fieldOfStudy: string;
          city: string;
          schoolName: string;
          country: string;
          province: string;
        }>;
      }>;
    };
    // Work data
    workData?: {
      hasWorkExperience?: boolean;
      workRecords?: Array<{
        id: string;
        fromYear: string;
        fromMonth: string;
        toYear: string;
        toMonth: string;
        occupation: string;
        city: string;
        companyName: string;
        country: string;
        province: string;
      }>;
      applications?: Array<{
        id: string;
        title: string;
        records: Array<{
          id: string;
          fromYear: string;
          fromMonth: string;
          toYear: string;
          toMonth: string;
          occupation: string;
          city: string;
          companyName: string;
          country: string;
          province: string;
        }>;
      }>;
    };
    // Travel data
    travelData?: {
      hasTravelHistory?: boolean;
      travelRecords?: Array<{
        id: string;
        fromYear: string;
        fromMonth: string;
        toYear: string;
        toMonth: string;
        country: string;
        location: string;
        purpose: string;
      }>;
      applications?: Array<{
        id: string;
        title: string;
        records: Array<{
          id: string;
          fromYear: string;
          fromMonth: string;
          toYear: string;
          toMonth: string;
          country: string;
          location: string;
          purpose: string;
        }>;
      }>;
    };
    // Visa history data
    visaHistoryData?: {
      hasVisaHistory?: boolean;
      countries?: string[];
      applications?: {
        [country: string]: {
          count: number;
          applications: Array<{
            id: string;
            country: string;
            uciNumber: string;
            applicationNumber: string;
            visaType: string;
            applicationDate: string;
            status: string;
            decisionDate?: string;
            expiryDate?: string;
            rejectionReason?: string;
            currentStatus?: string;
            notes?: string;
            documents?: any[];
          }>;
        };
      };
    };
    // Visa info data (separate from visa history)
    visaInfoData?: {
      hasVisaHistory?: boolean;
      countries?: string[];
      applications?: {
        [country: string]: {
          count: number;
          applications: Array<{
            id: string;
            country: string;
            uciNumber: string;
            applicationNumber: string;
            visaType: string;
            applicationDate: string;
            status: string;
            decisionDate?: string;
            expiryDate?: string;
            rejectionReason?: string;
            currentStatus?: string;
            notes?: string;
            documents?: any[];
          }>;
        };
      };
    };
  };
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
  };
  metadata: {
    signupSource?: string;
    lastIpAddress?: string;
    userAgent?: string;
    timezone?: string;
    referralSource?: string;
  };
  
  // Virtual properties
  isLocked: boolean;
  fullName: string;
  
  // Instance methods
  incrementLoginAttempts(): Promise<void>;
  resetLoginAttempts(): Promise<void>;
  isActive(): boolean;
  canAccess(requiredPermission: string): boolean;
}

/**
 * User Model Statics
 */
export interface IUserModel extends mongoose.Model<IUser> {
  findByEmail(email: string, tenantId?: string): Promise<(mongoose.Document<unknown, {}, IUser> & IUser) | null>;
  findActiveUsers(tenantId?: string): Promise<(mongoose.Document<unknown, {}, IUser> & IUser)[]>;
  findByTenant(tenantId: string): Promise<(mongoose.Document<unknown, {}, IUser> & IUser)[]>;
  findByAssignedTo(assignedTo: string): Promise<(mongoose.Document<unknown, {}, IUser> & IUser)[]>;
}

/**
 * User Schema
 */
const userSchema = new Schema<IUser>({
  tenantId: {
    type: Schema.Types.ObjectId,
    ref: 'Tenant',
    required: true,
    index: true
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'TenantTeamMember',
    index: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    index: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false // Don't include in queries by default
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending', 'suspended'],
    default: 'pending',
    index: true
  },
  emailVerified: {
    type: Boolean,
    default: false,
    index: true
  },
  emailVerificationToken: {
    type: String,
    select: false
  },
  passwordResetToken: {
    type: String,
    select: false
  },
  passwordResetExpires: {
    type: Date,
    select: false
  },
  lastLogin: {
    type: Date,
    index: true
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date,
    select: false
  },
  profile: {
    avatar: String,
    phone: {
      type: String,
      match: [/^\+?[\d\s\-\(\)]+$/, 'Invalid phone format']
    },
    timezone: {
      type: String,
      default: 'UTC'
    },
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'fr', 'es', 'de', 'it', 'pt', 'zh', 'ja', 'ko']
    },
    dateFormat: {
      type: String,
      default: 'MM/DD/YYYY',
      enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']
    },
    dateOfBirth: Date,
    nationality: String,
    address: String,
    emergencyContact: {
      name: String,
      phone: {
        type: String,
        match: [/^\+?[\d\s\-\(\)]+$/, 'Invalid phone format']
      },
      relationship: String
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      }
    },
    // Personal Info form data
    personalInfo: {
      hasOtherNames: Boolean,
      otherFirstName: String,
      otherLastName: String,
      sex: String,
      placeOfBirth: String,
      countryOfBirth: String,
      citizenship: String,
      currentResidence: {
        country: String,
        status: String,
        other: String,
        from: String,
        to: String
      },
      applyingFrom: {
        sameAsResidence: Boolean,
        country: String,
        status: String,
        other: String,
        from: String,
        to: String
      },
      maritalStatus: {
        status: String,
        dateOfMarriage: String,
        spouseName: {
          familyName: String,
          givenName: String
        }
      },
      previousMaritalStatus: {
        hasPrevious: Boolean,
        spouseName: {
          familyName: String,
          givenName: String
        },
        dateOfBirth: String,
        typeOfRelationship: String,
        from: String,
        to: String
      },
      languages: {
        nativeLanguage: String,
        communicateIn: String,
        mostAtEase: String,
        takenTest: Boolean,
        englishTest: {
          testType: String,
          listening: String,
          reading: String,
          writing: String,
          speaking: String
        },
        frenchTest: {
          testType: String,
          listening: String,
          reading: String,
          writing: String,
          speaking: String
        }
      },
      passport: {
        passportNumber: String,
        countryOfIssue: String,
        issueDate: String,
        expiryDate: String,
        taiwanPassport: Boolean,
        israeliPassport: Boolean
      },
      nationalId: {
        hasDocument: Boolean,
        documentNumber: String,
        countryOfIssue: String,
        issueDate: String,
        expiryDate: String
      },
      usPrCard: {
        hasCard: Boolean
      },
      contactInfo: {
        telephone: {
          number: String,
          type: String
        },
        alternateTelephone: {
          number: String,
          type: String
        },
        fax: {
          number: String,
          type: String
        },
        email: String
      }
    },
    // Education data
    educationData: {
      hasPostSecondaryEducation: { type: Boolean, default: false },
      educationRecords: [{
        id: String,
        fromYear: String,
        fromMonth: String,
        toYear: String,
        toMonth: String,
        levelOfEducation: String,
        fieldOfStudy: String,
        city: String,
        schoolName: String,
        country: String,
        province: String
      }],
      applications: [{
        id: String,
        title: String,
        records: [{
          id: String,
          fromYear: String,
          fromMonth: String,
          toYear: String,
          toMonth: String,
          levelOfEducation: String,
          fieldOfStudy: String,
          city: String,
          schoolName: String,
          country: String,
          province: String
        }]
      }]
    },
    // Work data
    workData: {
      hasWorkExperience: { type: Boolean, default: false },
      workRecords: [{
        id: String,
        fromYear: String,
        fromMonth: String,
        toYear: String,
        toMonth: String,
        occupation: String,
        city: String,
        companyName: String,
        country: String,
        province: String
      }],
      applications: [{
        id: String,
        title: String,
        records: [{
          id: String,
          fromYear: String,
          fromMonth: String,
          toYear: String,
          toMonth: String,
          occupation: String,
          city: String,
          companyName: String,
          country: String,
          province: String
        }]
      }]
    },
    // Travel data
    travelData: {
      hasTravelHistory: { type: Boolean, default: false },
      travelRecords: [{
        id: String,
        fromYear: String,
        fromMonth: String,
        toYear: String,
        toMonth: String,
        country: String,
        location: String,
        purpose: String
      }],
      applications: [{
        id: String,
        title: String,
        records: [{
          id: String,
          fromYear: String,
          fromMonth: String,
          toYear: String,
          toMonth: String,
          country: String,
          location: String,
          purpose: String
        }]
      }]
    },
    // Visa history data
    visaHistoryData: {
      hasVisaHistory: { type: Boolean, default: false },
      countries: [String],
      applications: {
        type: Schema.Types.Mixed, // Use Mixed instead of Map to match frontend Record type
        default: {}
      }
    },
    // Visa info data (separate from visa history)
    visaInfoData: {
      hasVisaHistory: { type: Boolean, default: false },
      countries: [String],
      applications: {
        type: Schema.Types.Mixed, // Use Mixed instead of Map to match frontend Record type
        default: {}
      }
    }
    ,
    // Visa new data (independent from visa history)
    visaNewData: {
      hasVisaHistory: { type: Boolean, default: false },
      countries: [String],
      applications: {
        type: Schema.Types.Mixed,
        default: {}
      }
    }
  },
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      }
    }
  },
  metadata: {
    signupSource: String,
    lastIpAddress: String,
    userAgent: String,
    timezone: String,
    referralSource: String
  }
}, baseSchemaOptions);

// Apply soft delete plugin
userSchema.plugin(softDeletePlugin);

// Indexes for performance
userSchema.index({ tenantId: 1, email: 1 }, { unique: true });
userSchema.index({ tenantId: 1, status: 1 });
userSchema.index({ assignedTo: 1, status: 1 });
userSchema.index({ emailVerified: 1, status: 1 });
userSchema.index({ lastLogin: -1 });
userSchema.index({ createdAt: -1 });

// PERFORMANCE FIX: Compound indexes for analytics and filtering
userSchema.index({ tenantId: 1, deletedAt: 1, status: 1 });
userSchema.index({ tenantId: 1, assignedTo: 1, deletedAt: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for account lock status
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > new Date());
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', {
  virtuals: true,
  transform: function(_doc: any, ret: any) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    // Never return password or sensitive fields
    delete ret.password;
    delete ret.emailVerificationToken;
    delete ret.passwordResetToken;
    delete ret.mfa?.secret;
    delete ret.mfa?.backupCodes;
    return ret;
  }
});

// Pre-save middleware
userSchema.pre('save', function(next) {
  // Ensure email is lowercase
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// Static methods
userSchema.statics.findByEmail = function(email: string, tenantId?: string) {
  const query: any = { email: email.toLowerCase(), deletedAt: null };
  if (tenantId) {
    query.tenantId = tenantId;
  }
  return this.findOne(query);
};

userSchema.statics.findActiveUsers = function(tenantId?: string) {
  const query: any = { status: 'active', deletedAt: null };
  if (tenantId) {
    query.tenantId = tenantId;
  }
  return this.find(query);
};

userSchema.statics.findByTenant = function(tenantId: string) {
  return this.find({ tenantId, deletedAt: null })
    .populate('assignedTo', 'firstName lastName email role');
};

userSchema.statics.findByAssignedTo = function(assignedTo: string) {
  return this.find({ assignedTo, deletedAt: null })
    .populate('tenantId', 'name domain');
};

// Instance methods
userSchema.methods.incrementLoginAttempts = function() {
  // If we have a previous lock that has expired, restart at 1
  if (this.lockUntil && this.lockUntil < new Date()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates: any = { $inc: { loginAttempts: 1 } };
  
  // Lock account after configured failed attempts for configured duration
  if (this.loginAttempts + 1 >= config.CLIENT_MAX_LOGIN_ATTEMPTS && !this.isLocked) {
    updates.$set = { lockUntil: new Date(Date.now() + config.CLIENT_LOCKOUT_DURATION_MS) };
  }
  
  return this.updateOne(updates);
};

userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 }
  });
};

userSchema.methods.isActive = function() {
  return this.status === 'active' && !this.isLocked;
};

userSchema.methods.canAccess = function(requiredPermission: string) {
  // Clients have basic permissions
  const clientPermissions = [
    'view_own_profile',
    'edit_own_profile',
    'view_own_applications',
    'upload_documents',
    'view_application_status'
  ];
  
  return clientPermissions.includes(requiredPermission);
};

// Export User model with methods
export const User = mongoose.model<IUser, IUserModel>('User', userSchema);
