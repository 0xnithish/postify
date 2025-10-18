'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getPosts } from '@/lib/supabase/posts'
import { getUserRole, type UserRole } from '@/lib/supabase/roles'
import PostCard from '@/components/post-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import type { Post } from '@/lib/supabase/roles'

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [userRole, setUserRole] = useState<UserRole | null>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
      }

      const roleData = await getUserRole(supabase)
      setUserRole(roleData)

      const postsData = await getPosts(roleData === 'moderator' || roleData === 'admin')
      setPosts(postsData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshPosts = () => {
    fetchUserData()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Spinner className="h-12 w-12 mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Postify</h1>
            <p className="text-muted-foreground mt-1">
              {userRole && (
                <Badge variant="secondary" className="ml-2">
                  {userRole}
                </Badge>
              )}
            </p>
          </div>
          <div className="flex gap-4 items-center">
            <Button asChild variant="outline">
              <a href="/settings">Settings</a>
            </Button>
            <Button asChild>
              <a href="/create">Create Post</a>
            </Button>
            <form action="/auth/logout" method="post">
              <Button type="submit" variant="destructive">
                Sign Out
              </Button>
            </form>
          </div>
        </div>

        {posts.length === 0 ? (
          <Card className="p-12 text-center">
            <CardHeader>
              <CardTitle>No posts yet</CardTitle>
              <CardDescription>
                {userRole === 'moderator' || userRole === 'admin'
                  ? "There are no posts in the system. Be the first to create one!"
                  : "No approved posts yet. Create the first post or wait for moderators to approve existing ones."
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <a href="/create">Create First Post</a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserRole={userRole}
                currentUserId={currentUserId}
                onUpdate={refreshPosts}
              />
            ))}
          </div>
        )}

        {(userRole === 'moderator' || userRole === 'admin') && posts.some(p => p.status === 'pending') && (
          <Alert className="mt-8">
            <AlertDescription>
              You have pending posts that require your approval. Use the Approve/Reject buttons on the posts above.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  )
}