"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { StatusChip } from "./status-chip"

interface RoleItem {
  id: string
  label: string
  icon?: React.ElementType
  status: "ready" | "waiting" | "blocked" | "info"
  description?: string
}

interface RotatingRoleRingProps {
  roles: RoleItem[]
  activeRoleId: string
  onRoleChange: (roleId: string) => void
  size?: number
  className?: string
}

export function RotatingRoleRing({ 
  roles, 
  activeRoleId, 
  onRoleChange, 
  size = 420,
  className 
}: RotatingRoleRingProps) {
  const activeRole = roles.find(r => r.id === activeRoleId) || roles[0]
  const ringRadius = size / 2 - 28

  return (
    <div 
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="region"
      aria-label="Role selector"
    >
      {/* Outer rotating ring */}
      <div 
        className="absolute inset-0 animate-spin-slow"
        aria-hidden="true"
        style={{ width: size, height: size }}
      >
        {/* Ring path */}
        <svg className="w-full h-full text-[var(--border)]" viewBox={`0 0 ${size} ${size}`} fill="none">
          <circle 
            cx={size / 2} 
            cy={size / 2} 
            r={ringRadius} 
            stroke="currentColor" 
            strokeWidth="1" 
            strokeDasharray="8 12" 
          />
        </svg>
        
        {/* Floating role chips on the ring - counter-rotate to keep text horizontal */}
        {roles.map((role, index) => {
          const angle = (index * 360 / roles.length - 90) * (Math.PI / 180)
          const x = size / 2 + ringRadius * Math.cos(angle)
          const y = size / 2 + ringRadius * Math.sin(angle)
          const isActive = activeRoleId === role.id
          
          return (
            <div
              key={role.id}
              className={cn(
                "absolute animate-counterspin transition-all duration-[var(--duration-normal)]",
                isActive && "scale-110"
              )}
              style={{
                left: x,
                top: y,
                transform: "translate(-50%, -50%)",
                zIndex: isActive ? 10 : 5,
              }}
            >
              <button
                onClick={() => onRoleChange(role.id)}
                aria-pressed={isActive}
                aria-label={`Switch to ${role.label} view`}
                className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                <StatusChip 
                  status={role.status} 
                  label={role.label}
                  showDot={true}
                  size="md"
                  className={cn(
                    "shadow-[var(--shadow-md)] transition-all duration-[var(--duration-fast)]",
                    "hover:shadow-[var(--shadow-lg)]",
                    isActive && "ring-2 ring-[var(--ready)] ring-offset-2 ring-offset-[var(--surface)]"
                  )}
                />
              </button>
            </div>
          )
        })}
      </div>

      {/* Center Profile Card */}
      <div className="relative z-20 flex flex-col items-center p-6 text-center">
        <div className={cn(
          "w-20 h-20 rounded-[var(--radius-md)] flex items-center justify-center mb-4",
          "bg-[var(--ready-20)]"
        )}>
          <div className="w-10 h-10 rounded-full bg-[var(--ready)] text-white flex items-center justify-center font-heading font-bold text-lg">
            {activeRole.label.charAt(0)}
          </div>
        </div>
        <h3 className="heading-5 mb-1 text-white">{activeRole.label}</h3>
        {activeRole.description && (
          <p className="body-sm text-[var(--text-muted)] max-w-xs">{activeRole.description}</p>
        )}
        <div className="mt-4 flex gap-1" role="tablist" aria-label="Role indicators">
          {roles.map((role, index) => (
            <button
              key={role.id}
              onClick={() => onRoleChange(role.id)}
              role="tab"
              aria-selected={activeRoleId === role.id}
              aria-label={role.label}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-[var(--duration-fast)]",
                activeRoleId === role.id
                  ? "bg-[var(--ready)] w-6"
                  : "bg-[var(--border-strong)] hover:bg-[var(--border)]"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}