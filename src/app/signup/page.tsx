"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-16 bg-[var(--rail)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-6" aria-label="PitchPeople Home">
            <svg className="w-12 h-12" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <rect width="40" height="40" rx="8" fill="var(--ready)" />
              <circle cx="20" cy="20" r="10" stroke="white" strokeWidth="2" fill="none" />
              <circle cx="20" cy="20" r="3" fill="white" />
            </svg>
          </Link>
          <h1 className="heading-4 mb-2 text-white">Create your account</h1>
          <p className="body-sm text-[var(--text-muted)]">Join PitchPeople and start managing tournaments</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Create Account</CardTitle>
            <CardDescription>Sign up to get started with PitchPeople</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="caption text-[var(--text-muted)]">Use at least 8 characters with a mix of letters and numbers.</p>
              </div>
              <Button type="submit" className="w-full">
                Create Account
              </Button>
            </form>
            <div className="mt-6 text-center text-sm">
              <span className="text-[var(--text-secondary)]">Already have an account? </span>
              <Link href="/login" className="font-medium text-[var(--ready)] hover:text-[var(--ready-hover)]">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center caption text-[var(--text-muted)]">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[var(--ready)]">Terms of Service</Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[var(--ready)]">Privacy Policy</Link>
        </p>
      </div>
    </div>
  )
}