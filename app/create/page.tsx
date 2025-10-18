'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createPost } from '@/lib/supabase/posts'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function CreatePost() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (!title.trim() || !content.trim()) {
      setMessage('Please fill in both title and content')
      setLoading(false)
      return
    }

    try {
      const success = await createPost(title, content)
      if (success) {
        setMessage('Post created successfully! It will be visible once approved by a moderator.')
        setTimeout(() => {
          router.push('/')
        }, 2000)
      } else {
        setMessage('Failed to create post. Please try again.')
      }
    } catch (error) {
      console.error('Post creation error:', error)
      setMessage('An error occurred while creating the post. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Create a Post</CardTitle>
              <CardDescription>
                Share your thoughts with the community
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter your post title"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={8}
                    placeholder="Write your post content here..."
                    required
                  />
                </div>

                {message && (
                  <Alert variant={message.includes('success') ? 'default' : 'destructive'}>
                    <AlertDescription>
                      {message}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1"
                  >
                    {loading ? 'Creating...' : 'Create Post'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push('/')}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Alert className="mt-6">
            <AlertDescription>
              <strong>Note:</strong> Your post will be created as "pending" and will be visible to other users once approved by a moderator.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  )
}