'use client'

import { useState } from 'react'
import { Package } from 'lucide-react'

interface LazyImageProps {
  src?: string | null
  alt: string
  className?: string
  fallback?: React.ReactNode
}

export default function LazyImage({ src, alt, className = '', fallback }: LazyImageProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
        {fallback || <Package className="w-8 h-8 text-gray-400" />}
      </div>
    )
  }

  return (
    <>
      {isLoading && (
        <div className={`bg-gray-100 animate-pulse flex items-center justify-center ${className}`}>
          {fallback || <Package className="w-8 h-8 text-gray-400" />}
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoading ? 'hidden' : ''}`}
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false)
          setHasError(true)
        }}
      />
    </>
  )
}

