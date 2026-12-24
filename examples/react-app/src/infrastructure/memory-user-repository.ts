// ---------------------------------------------
// Imports
// ---------------------------------------------

import type { User, UserRepository } from '@/domain/user'

// ---------------------------------------------
// Adapters
// ---------------------------------------------

export function createMemoryUserRepository(users: readonly User[]): UserRepository {
  return {
    findAll: () => Promise.resolve(users),
  }
}
