/**
 * Rate limiter utility to prevent API abuse
 */
export class RateLimiter {
    private requests: number[] = []
    private readonly maxRequests: number
    private readonly windowMs: number

    constructor(maxRequests: number = 10, windowMs: number = 60000) {
        this.maxRequests = maxRequests
        this.windowMs = windowMs
    }

    /**
     * Check if a request can be made
     * @returns true if request is allowed, false if rate limited
     */
    canMakeRequest(): boolean {
        const now = Date.now()

        // Remove old requests outside the window
        this.requests = this.requests.filter(
            (timestamp) => now - timestamp < this.windowMs
        )

        // Check if we're under the limit
        if (this.requests.length < this.maxRequests) {
            this.requests.push(now)
            return true
        }

        return false
    }

    /**
     * Get time until next request is allowed
     * @returns milliseconds until next request
     */
    getTimeUntilNextRequest(): number {
        if (this.requests.length === 0) return 0

        const oldestRequest = Math.min(...this.requests)
        const timeUntilOldestExpires = this.windowMs - (Date.now() - oldestRequest)

        return Math.max(0, timeUntilOldestExpires)
    }

    /**
     * Get current request count in the window
     */
    getCurrentRequestCount(): number {
        const now = Date.now()
        this.requests = this.requests.filter(
            (timestamp) => now - timestamp < this.windowMs
        )
        return this.requests.length
    }
}

// Global rate limiter instance
export const rateLimiter = new RateLimiter(10, 60000) // 10 requests per minute
