'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getUserRole, updateUserRole, getUserProfile, updateUserProfile, type UserRole, type Profile } from '@/lib/supabase/roles'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const roles: { value: UserRole; label: string; description: string }[] = [
  {
    value: 'user',
    label: 'User',
    description: 'Can view approved posts and create new posts (pending approval)'
  },
  {
    value: 'moderator',
    label: 'Moderator',
    description: 'Can view all posts, approve/reject posts, and create posts'
  },
  {
    value: 'admin',
    label: 'Administrator',
    description: 'Full access including viewing all posts, managing content, and user roles'
  }
]

export default function Settings() {
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null)
  const [selectedRole, setSelectedRole] = useState<UserRole>('user')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileForm, setProfileForm] = useState({
    username: '',
    first_name: '',
    last_name: ''
  })
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [updatingProfile, setUpdatingProfile] = useState(false)
  const [message, setMessage] = useState('')
  const supabase = createClient()

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    try {
      const [role, profileData] = await Promise.all([
        getUserRole(supabase),
        getUserProfile(supabase)
      ])

      setCurrentRole(role)
      setSelectedRole(role || 'user')
      setProfile(profileData)

      if (profileData) {
        setProfileForm({
          username: profileData.username || '',
          first_name: profileData.first_name || '',
          last_name: profileData.last_name || ''
        })
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      setMessage('Error fetching user data')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpdatingProfile(true)
    setMessage('')

    try {
      const success = await updateUserProfile(supabase, profileForm)
      if (success) {
        setMessage('Profile updated successfully!')
        await fetchUserData() // Refresh the profile data
      } else {
        setMessage('Failed to update profile. Please try again.')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      setMessage('An error occurred while updating profile. Please try again.')
    } finally {
      setUpdatingProfile(false)
    }
  }

  const handleRoleChange = async () => {
    if (selectedRole === currentRole) return

    setUpdating(true)
    setMessage('')

    try {
      const success = await updateUserRole(supabase, selectedRole)
      if (success) {
        setCurrentRole(selectedRole)
        setMessage('Role updated successfully! Please refresh the page to see changes.')
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        setMessage('Failed to update role. Please try again.')
      }
    } catch (error) {
      console.error('Error updating role:', error)
      setMessage('An error occurred while updating role. Please try again.')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-1">
              Manage your account settings and preferences
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first-name">First Name</Label>
                    <Input
                      id="first-name"
                      value={profileForm.first_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, first_name: e.target.value }))}
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input
                      id="last-name"
                      value={profileForm.last_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, last_name: e.target.value }))}
                      placeholder="Enter your last name"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={profileForm.username}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Enter your username"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={profile?.email || ''}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Email cannot be changed here
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={updatingProfile}
                  className="w-full"
                >
                  {updatingProfile ? 'Updating...' : 'Update Profile'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Role Management</CardTitle>
              <CardDescription>
                Change your user role to access different features and permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="current-role">Current Role</Label>
                <div className="mt-2">
                  <Badge variant="secondary" className="text-sm">
                    {currentRole || 'user'}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div>
                <Label htmlFor="role-select">Select New Role</Label>
                <Select value={selectedRole} onValueChange={(value: UserRole) => setSelectedRole(value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        <div>
                          <div className="font-medium">{role.label}</div>
                          <div className="text-sm text-muted-foreground">{role.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedRole !== currentRole && (
                <div className="space-y-4">
                  <Alert>
                    <AlertDescription>
                      You are about to change your role from <strong>{currentRole}</strong> to <strong>{selectedRole}</strong>.
                      This will change your permissions immediately.
                    </AlertDescription>
                  </Alert>

                  <Button
                    onClick={handleRoleChange}
                    disabled={updating}
                    className="w-full"
                  >
                    {updating ? 'Updating...' : `Change Role to ${selectedRole}`}
                  </Button>
                </div>
              )}

              {message && (
                <Alert variant={message.includes('success') ? 'default' : 'destructive'}>
                  <AlertDescription>{message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Role Permissions</CardTitle>
              <CardDescription>
                Overview of what each role can do
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {roles.map((role) => (
                  <div key={role.value} className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={currentRole === role.value ? "default" : "outline"}>
                        {role.label}
                      </Badge>
                      {currentRole === role.value && (
                        <Badge variant="secondary">Current</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{role.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}