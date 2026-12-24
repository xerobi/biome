// ---------------------------------------------
// Types
// ---------------------------------------------

export type User = Readonly<{
  id: string
  name: string
}>

// ---------------------------------------------
// Ports
// ---------------------------------------------

export interface UserRepository {
  findAll(): Promise<readonly User[]>
}
