"use client"

import Link from "next/link"
import { Twitter, Github, Linkedin } from "lucide-react"

export function AppFooter() {
  return (
    <footer className="border-t border-white/10 bg-[var(--rail)]">
      <div className="container py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-6" aria-label="PitchPeople Home">
              <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <rect width="40" height="40" rx="8" fill="var(--ready)" />
                <circle cx="20" cy="20" r="10" stroke="white" strokeWidth="2" fill="none" />
                <circle cx="20" cy="20" r="3" fill="white" />
              </svg>
              <span className="font-heading font-black text-xl tracking-tight text-white">
                PitchPeople
              </span>
            </Link>
            <p className="body-sm max-w-xs text-[var(--text-muted)]">
              One identity, every role. The sports-tech platform for modern organizations.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading font-bold text-white mb-4">Product</h4>
            <ul className="space-y-3 text-[var(--text-muted)]">
              <li><Link href="/tournaments" className="hover:text-[var(--ready)] transition-colors">Tournaments</Link></li>
              <li><Link href="/teams" className="hover:text-[var(--ready)] transition-colors">Teams</Link></li>
              <li><Link href="/matches" className="hover:text-[var(--ready)] transition-colors">Matches</Link></li>
              <li><Link href="/standings" className="hover:text-[var(--ready)] transition-colors">Standings</Link></li>
              <li><Link href="/analytics" className="hover:text-[var(--ready)] transition-colors">Analytics</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold text-white mb-4">Resources</h4>
            <ul className="space-y-3 text-[var(--text-muted)]">
              <li><Link href="/docs" className="hover:text-[var(--ready)] transition-colors">Documentation</Link></li>
              <li><Link href="/help" className="hover:text-[var(--ready)] transition-colors">Help Center</Link></li>
              <li><Link href="/community" className="hover:text-[var(--ready)] transition-colors">Community</Link></li>
              <li><Link href="/api" className="hover:text-[var(--ready)] transition-colors">API Reference</Link></li>
              <li><Link href="/status" className="hover:text-[var(--ready)] transition-colors">System Status</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading font-bold text-white mb-4">Company</h4>
            <ul className="space-y-3 text-[var(--text-muted)]">
              <li><Link href="/about" className="hover:text-[var(--ready)] transition-colors">About</Link></li>
              <li><Link href="/blog" className="hover:text-[var(--ready)] transition-colors">Blog</Link></li>
              <li><Link href="/careers" className="hover:text-[var(--ready)] transition-colors">Careers</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--ready)] transition-colors">Contact</Link></li>
              <li><Link href="/press" className="hover:text-[var(--ready)] transition-colors">Press Kit</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <p className="caption text-center sm:text-left text-[var(--text-muted)]">
            &copy; {new Date().getFullYear()} PitchPeople. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6 text-[var(--text-muted)]">
            <Link href="/privacy" className="caption hover:text-[var(--ready)] transition-colors">Privacy</Link>
            <Link href="/terms" className="caption hover:text-[var(--ready)] transition-colors">Terms</Link>
            <Link href="/cookies" className="caption hover:text-[var(--ready)] transition-colors">Cookies</Link>
            <Link href="/security" className="caption hover:text-[var(--ready)] transition-colors">Security</Link>
          </div>
          
          <div className="flex items-center gap-4">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-[var(--text-muted)] hover:text-[var(--ready)] transition-colors" aria-label="Twitter">
              <Twitter className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[var(--text-muted)] hover:text-[var(--ready)] transition-colors" aria-label="GitHub">
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-[var(--text-muted)] hover:text-[var(--ready)] transition-colors" aria-label="LinkedIn">
              <Linkedin className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}