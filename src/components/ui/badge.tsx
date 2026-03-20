interface BadgeProps {
  children: React.ReactNode
  color?: string
  bgColor?: string
  className?: string
}

export function Badge({ children, color = '#1A1A2E', bgColor, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}
      style={{
        color,
        backgroundColor: bgColor || `${color}20`,
      }}
    >
      {children}
    </span>
  )
}
