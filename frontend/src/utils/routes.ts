/**
 * Centralized Route Configuration
 * Prevents code duplication and ensures consistency
 */

export const USER_ROUTES = {
  super_admin: '/super-admin/dashboard',
  tenant_admin: '/tenant-admin/dashboard',
  team_member: '/team-member/dashboard',
  client: '/client/dashboard',
} as const;

export type UserType = keyof typeof USER_ROUTES;

/**
 * Get the appropriate route for a user type
 * @param userType - The user type
 * @param userRole - The user role (for team members)
 * @returns The route path for the user type
 */
export function getRouteForUser(userType: string, userRole?: string): string {
  // Special case: Admin team members should be redirected to tenant admin dashboard
  if (userType === 'team_member' && userRole === 'admin') {
    return USER_ROUTES.tenant_admin;
  }
  
  // All other team members go to their own dashboard
  if (userType === 'team_member') {
    return USER_ROUTES.team_member;
  }
  
  return USER_ROUTES[userType as UserType] || '/';
}
