/**
 * Analytics utility for tracking user engagement and learning progress
 */

export interface ProblemSession {
    problemName: string
    startTime: number
    endTime?: number
    hintsUsed: number
    messagesExchanged: number
    difficulty?: 'Easy' | 'Medium' | 'Hard'
    solved: boolean
}

export interface LearningMetrics {
    totalProblemsAttempted: number
    totalHintsUsed: number
    averageHintsPerProblem: number
    problemsSolved: number
    successRate: number
    favoriteTopics: string[]
    streakDays: number
}

export class Analytics {
    private static readonly STORAGE_KEY = 'codeWired_analytics'

    /**
     * Track a new problem session
     */
    static async startProblemSession(problemName: string): Promise<void> {
        const session: ProblemSession = {
            problemName,
            startTime: Date.now(),
            hintsUsed: 0,
            messagesExchanged: 0,
            solved: false,
        }

        const sessions = await this.getSessions()
        sessions.push(session)
        await this.saveSessions(sessions)
    }

    /**
     * Update problem session with hint usage
     */
    static async trackHintUsage(problemName: string): Promise<void> {
        const sessions = await this.getSessions()
        const currentSession = sessions.find(
            (s) => s.problemName === problemName && !s.endTime
        )

        if (currentSession) {
            currentSession.hintsUsed++
            await this.saveSessions(sessions)
        }
    }

    /**
     * Track message exchange
     */
    static async trackMessage(problemName: string): Promise<void> {
        const sessions = await this.getSessions()
        const currentSession = sessions.find(
            (s) => s.problemName === problemName && !s.endTime
        )

        if (currentSession) {
            currentSession.messagesExchanged++
            await this.saveSessions(sessions)
        }
    }

    /**
     * Mark problem as solved
     */
    static async markProblemSolved(problemName: string): Promise<void> {
        const sessions = await this.getSessions()
        const currentSession = sessions.find(
            (s) => s.problemName === problemName && !s.endTime
        )

        if (currentSession) {
            currentSession.solved = true
            currentSession.endTime = Date.now()
            await this.saveSessions(sessions)
        }
    }

    /**
     * Get learning metrics
     */
    static async getLearningMetrics(): Promise<LearningMetrics> {
        const sessions = await this.getSessions()
        const completedSessions = sessions.filter((s) => s.endTime)

        const totalProblemsAttempted = completedSessions.length
        const totalHintsUsed = completedSessions.reduce(
            (sum, s) => sum + s.hintsUsed,
            0
        )
        const problemsSolved = completedSessions.filter((s) => s.solved).length

        return {
            totalProblemsAttempted,
            totalHintsUsed,
            averageHintsPerProblem:
                totalProblemsAttempted > 0
                    ? totalHintsUsed / totalProblemsAttempted
                    : 0,
            problemsSolved,
            successRate:
                totalProblemsAttempted > 0
                    ? (problemsSolved / totalProblemsAttempted) * 100
                    : 0,
            favoriteTopics: [], // Could be extracted from problem names
            streakDays: 0, // Could be calculated from session dates
        }
    }

    /**
     * Get all sessions
     */
    private static async getSessions(): Promise<ProblemSession[]> {
        if (!chrome?.storage?.local) return []

        try {
            const result = await chrome.storage.local.get(this.STORAGE_KEY)
            return result[this.STORAGE_KEY] || []
        } catch (error) {
            console.error('Failed to get analytics data:', error)
            return []
        }
    }

    /**
     * Save sessions to storage
     */
    private static async saveSessions(sessions: ProblemSession[]): Promise<void> {
        if (!chrome?.storage?.local) return

        try {
            await chrome.storage.local.set({
                [this.STORAGE_KEY]: sessions,
            })
        } catch (error) {
            console.error('Failed to save analytics data:', error)
        }
    }

    /**
     * Clear all analytics data
     */
    static async clearAnalytics(): Promise<void> {
        if (!chrome?.storage?.local) return

        try {
            await chrome.storage.local.remove(this.STORAGE_KEY)
        } catch (error) {
            console.error('Failed to clear analytics data:', error)
        }
    }
}
