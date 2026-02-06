/**
 * Advanced TypeScript types for form handling
 * Provides type-safe field paths and value extraction
 */

// Template literal types for nested object paths
export type PathsToFields<T> = T extends object
  ? {
      [K in keyof T]: K extends string
        ? T[K] extends object
          ? T[K] extends Array<any>
            ? `${K}.${number}` | `${K}.${number}.${PathsToFields<T[K][number]>}`
            : `${K}.${PathsToFields<T[K]>}`
          : K
        : never;
    }[keyof T]
  : never;

// Extract value type at a specific path
export type ValueAtPath<T, P extends string> = P extends keyof T
  ? T[P]
  : P extends `${infer K}.${infer Rest}`
  ? K extends keyof T
    ? ValueAtPath<T[K], Rest>
    : never
  : never;

// Type-safe onChange handler
export type TypeSafeOnChange<T> = <K extends PathsToFields<T>>(
  field: K,
  value: ValueAtPath<T, K>
) => void;

// Nested validation errors structure
export type NestedValidationErrors<T> = {
  [K in keyof T]?: T[K] extends object
    ? T[K] extends Array<any>
      ? Array<NestedValidationErrors<T[K][number]> | string>
      : NestedValidationErrors<T[K]>
    : string;
};

// Example usage:
// type PersonalInfoPaths = PathsToFields<PersonalInfo>;
// // Results in: "firstName" | "lastName" | "languages.englishTest.listening" | etc.
//
// type FirstNameType = ValueAtPath<PersonalInfo, "firstName">;
// // Results in: string
//
// type ListeningScoreType = ValueAtPath<PersonalInfo, "languages.englishTest.listening">;
// // Results in: number
