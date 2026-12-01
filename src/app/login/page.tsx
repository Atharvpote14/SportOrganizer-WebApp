"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"
import { signIn } from "next-auth/react"

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-16 bg-[var(--rail)]">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-3 mb-6" aria-label="TEVRA Home">
            <img src="/logo.png" alt="TEVRA Logo" className="w-12 h-12 object-contain" />
          </Link>
          <h1 className="heading-4 mb-2 text-white">Welcome back</h1>
          <p className="body-sm text-[var(--text-muted)]">Sign in to your account to continue</p>
        </div>

        <Card>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl">Sign In</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link href="/forgot-password" className="caption text-[var(--ready)] hover:text-[var(--ready-hover)]">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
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
              </div>
              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>

            <div className="mt-4">
              <Button variant="outline" className="w-full" onClick={() => signIn("google")}>
                Sign in with Google
              </Button>
            </div>

            <div className="mt-6 text-center text-sm">
              <span className="text-[var(--text-secondary)]">Don&apos;t have an account? </span>
              <Link href="/signup" className="font-medium text-[var(--ready)] hover:text-[var(--ready-hover)]">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center caption text-[var(--text-muted)]">
          By signing in, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-[var(--ready)]">Terms of Service</Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline hover:text-[var(--ready)]">Privacy Policy</Link>
        </p>
      </div>
    </div>
  )
}
