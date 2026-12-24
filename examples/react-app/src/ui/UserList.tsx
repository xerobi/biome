// ---------------------------------------------
// Imports
// ---------------------------------------------

import { useEffect, useState } from 'react'

import { listUsers } from '@/application/list-users'
import type { User, UserRepository } from '@/domain/user'

// ---------------------------------------------
// Types
// ---------------------------------------------

type UserListProps = Readonly<{
  repository: UserRepository
}>

// ---------------------------------------------
// Component
// ---------------------------------------------

export function UserList({ repository }: UserListProps) {
  const [users, setUsers] = useState<readonly User[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    listUsers(repository)
      .then((result) => {
        if (active) {
          setUsers(result)
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not load users.')
        }
      })

    return () => {
      active = false
    }
  }, [repository])

  if (error !== null) {
    return <p role="alert">{error}</p>
  }

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  )
}
