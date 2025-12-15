import React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps {
    value: number
    max?: number
    className?: string
    showPercentage?: boolean
    size?: 'sm' | 'md' | 'lg'
}

export const Progress: React.FC<ProgressProps> = ({
    value,
    max = 100,
    className,
    showPercentage = false,
    size = 'md',
}) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

    const sizeClasses = {
        sm: 'h-1',
        md: 'h-2',
        lg: 'h-3',
    }

    return (
        <div className={cn('w-full', className)}>
            <div
                className={cn(
                    'w-full bg-gray-200 rounded-full overflow-hidden',
                    sizeClasses[size]
                )}
            >
                <div
                    className="h-full bg-blue-500 transition-all duration-300 ease-in-out"
                    style={{ width: `${percentage}%` }}
                />
            </div>
            {showPercentage && (
                <div className="text-xs text-gray-500 mt-1 text-center">
                    {Math.round(percentage)}%
                </div>
            )}
        </div>
    )
}

interface CircularProgressProps {
    value: number
    max?: number
    size?: number
    strokeWidth?: number
    className?: string
    showPercentage?: boolean
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
    value,
    max = 100,
    size = 40,
    strokeWidth = 4,
    className,
    showPercentage = true,
}) => {
    const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
    const radius = (size - strokeWidth) / 2
    const circumference = radius * 2 * Math.PI
    const strokeDasharray = circumference
    const strokeDashoffset = circumference - (percentage / 100) * circumference

    return (
        <div className={cn('relative inline-flex', className)}>
            <svg
                width={size}
                height={size}
                className="transform -rotate-90"
            >
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="none"
                    className="text-gray-200"
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="currentColor"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="text-blue-500 transition-all duration-300 ease-in-out"
                    strokeLinecap="round"
                />
            </svg>
            {showPercentage && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-700">
                        {Math.round(percentage)}%
                    </span>
                </div>
            )}
        </div>
    )
}
