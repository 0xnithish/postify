import { createClient } from './client'

export async function syncMissingProfiles(): Promise<void> {
  const supabase = createClient()

  try {
    // Get all posts that don't have corresponding profiles
    const { data: postsWithoutProfiles, error: postsError } = await supabase
      .from('posts')
      .select('author_id')
      .not('author_id', 'in', `(SELECT id FROM profiles)`)

    if (postsError) {
      console.error('Error finding posts without profiles:', postsError)
      return
    }

    if (postsWithoutProfiles && postsWithoutProfiles.length > 0) {
      console.log(`Found ${postsWithoutProfiles.length} posts without profiles`)

      // For each missing author_id, we would need to get their auth user info
      // but since we can't access auth.users easily, we'll create placeholder profiles
      for (const post of postsWithoutProfiles) {
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            id: post.author_id,
            email: 'Unknown User',
            user_role: 'user'
          })

        if (insertError) {
          console.error(`Error creating profile for ${post.author_id}:`, insertError)
        } else {
          console.log(`Created profile for ${post.author_id}`)
        }
      }
    }
  } catch (error) {
    console.error('Error syncing profiles:', error)
  }
}