export type UserRole = 'user' | 'moderator' | 'admin'

export interface Profile {
  id: string
  email: string
  user_role: UserRole
  username?: string
  first_name?: string
  last_name?: string
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  title: string
  content: string
  author_id: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
  profiles?: Profile
}

export async function getUserRole(supabase: any): Promise<UserRole | null> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('user_role')
    .eq('id', user.id)
    .single()

  return profile?.user_role || 'user'
}

export function canModerate(role: UserRole | null): boolean {
  return role === 'moderator' || role === 'admin'
}

export function canAdmin(role: UserRole | null): boolean {
  return role === 'admin'
}

export async function updateUserRole(supabase: any, newRole: UserRole): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return false

  const { error } = await supabase
    .from('profiles')
    .update({ user_role: newRole })
    .eq('id', user.id)

  if (error) {
    console.error('Error updating user role:', error)
    return false
  }

  return true
}

export async function getUserProfile(supabase: any): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }

  return profile
}

export async function updateUserProfile(supabase: any, updates: {
  username?: string
  first_name?: string
  last_name?: string
}): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return false

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)

  if (error) {
    console.error('Error updating user profile:', error)
    return false
  }

  return true
}