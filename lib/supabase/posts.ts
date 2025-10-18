import { createClient } from './client'
import type { Post } from './roles'

export async function getPosts(includePending = false): Promise<Post[]> {
  const supabase = createClient()

  try {
    // Get posts without joining profiles to avoid RLS recursion
    let postsQuery = supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })

    if (!includePending) {
      postsQuery = postsQuery.eq('status', 'approved')
    }

    const { data: postsData, error: postsError } = await postsQuery

    if (postsError) {
      console.error('Error fetching posts:', JSON.stringify(postsError, null, 2))
      return []
    }

    if (!postsData || postsData.length === 0) {
      return []
    }

    // Get author information for all unique author IDs
    const authorIds = [...new Set(postsData.map(post => post.author_id).filter(Boolean))]

    if (authorIds.length === 0) {
      return postsData.map(post => ({
        ...post,
        profiles: {
          email: 'Unknown User',
          user_role: 'user',
          username: 'unknown',
          first_name: null,
          last_name: null
        }
      }))
    }

    // Try to get profile information for authors
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, email, user_role, username, first_name, last_name')
      .in('id', authorIds)

    const profilesMap = new Map()
    if (!profilesError && profilesData) {
      profilesData.forEach(profile => {
        profilesMap.set(profile.id, profile)
      })
    }

    // Combine posts with their author profiles
    return postsData.map(post => ({
      ...post,
      profiles: profilesMap.get(post.author_id) || {
        email: 'Unknown User',
        user_role: 'user',
        username: post.author_id?.substring(0, 8) || 'unknown', // Use partial ID as fallback
        first_name: null,
        last_name: null
      }
    }))
  } catch (error) {
    console.error('Unexpected error in getPosts:', error)
    return []
  }
}

export async function createPost(title: string, content: string): Promise<boolean> {
  const supabase = createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  try {
    // First, ensure the user has a profile
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .single()

    if (!existingProfile) {
      // Create a profile if it doesn't exist
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email || 'Unknown User',
          user_role: 'user',
          username: user.email?.split('@')[0] || 'user' // Use email prefix as default username
        })

      if (profileError) {
        console.error('Error creating profile:', profileError)
        return false
      }
    }

    // Now create the post
    const { error } = await supabase
      .from('posts')
      .insert({
        title,
        content,
        author_id: user.id
      })

    if (error) {
      console.error('Error creating post:', JSON.stringify(error, null, 2))
      console.error('Error details:', error.message, error.details, error.hint)
      return false
    }

    return true
  } catch (error) {
    console.error('Unexpected error in createPost:', error)
    return false
  }
}

export async function updatePostStatus(postId: string, status: 'approved' | 'rejected'): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('posts')
    .update({ status })
    .eq('id', postId)

  if (error) {
    console.error('Error updating post status:', error)
    return false
  }

  return true
}

export async function deletePost(postId: string): Promise<boolean> {
  const supabase = createClient()

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)

  if (error) {
    console.error('Error deleting post:', error)
    return false
  }

  return true
}