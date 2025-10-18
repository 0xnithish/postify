'use client'

import { useState } from 'react'
import { updatePostStatus, deletePost } from '@/lib/supabase/posts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Post, UserRole } from '@/lib/supabase/roles'

interface PostCardProps {
  post: Post
  currentUserRole: UserRole | null
  currentUserId?: string
  onUpdate?: () => void
}

export default function PostCard({ post, currentUserRole, currentUserId, onUpdate }: PostCardProps) {
  const [loading, setLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleApprove = async () => {
    setLoading(true)
    const success = await updatePostStatus(post.id, 'approved')
    if (success && onUpdate) {
      onUpdate()
    }
    setLoading(false)
  }

  const handleReject = async () => {
    setLoading(true)
    const success = await updatePostStatus(post.id, 'rejected')
    if (success && onUpdate) {
      onUpdate()
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    setLoading(true)
    const success = await deletePost(post.id)
    if (success && onUpdate) {
      onUpdate()
    }
    setLoading(false)
    setShowDeleteConfirm(false)
  }

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'approved':
        return 'default'
      case 'rejected':
        return 'destructive'
      case 'pending':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const canModerate = currentUserRole === 'moderator' || currentUserRole === 'admin'
  const canDelete = canModerate || (currentUserId && currentUserId === post.author_id)

  return (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="mb-2">{post.title}</CardTitle>
            <p className="text-muted-foreground mb-2">{post.content}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>
                By {(() => {
                  const profile = post.profiles
                  // Prioritize username as requested
                  if (profile?.username && profile.username !== 'unknown') {
                    return profile.username
                  }
                  // Fallback to email if no username
                  return profile?.email || 'Unknown User'
                })()}
              </span>
              <span>•</span>
              <span>{new Date(post.created_at).toLocaleDateString()}</span>
              <Badge variant={getStatusVariant(post.status)}>
                {post.status}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>

      {(canModerate && post.status === 'pending') || canDelete ? (
        <CardContent>
          <Separator className="mb-4" />
          <div className="flex gap-2 flex-wrap">
            {canModerate && post.status === 'pending' && (
              <>
                <Button
                  onClick={handleApprove}
                  disabled={loading}
                  variant="default"
                >
                  {loading ? 'Processing...' : 'Approve'}
                </Button>
                <Button
                  onClick={handleReject}
                  disabled={loading}
                  variant="destructive"
                >
                  {loading ? 'Processing...' : 'Reject'}
                </Button>
              </>
            )}

            {canDelete && (
              !showDeleteConfirm ? (
                <Button
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={loading}
                  variant="outline"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Delete
                </Button>
              ) : (
                <div className="flex gap-2 items-center">
                  <Alert className="flex-1">
                    <AlertDescription>
                      Are you sure you want to delete this post? This action cannot be undone.
                    </AlertDescription>
                  </Alert>
                  <Button
                    onClick={handleDelete}
                    disabled={loading}
                    variant="destructive"
                    size="sm"
                  >
                    {loading ? 'Deleting...' : 'Confirm'}
                  </Button>
                  <Button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={loading}
                    variant="outline"
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              )
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}