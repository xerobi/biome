// ---------------------------------------------
// Imports
// ---------------------------------------------

import type { User, UserRepository } from '@/domain/user'

// ---------------------------------------------
// Use cases
// ---------------------------------------------

export async function listUsers(repository: UserRepository): Promise<readonly User[]> {
  const users = await repository.findAll()
  return users.toSorted((a, b) => a.name.localeCompare(b.name))
}
