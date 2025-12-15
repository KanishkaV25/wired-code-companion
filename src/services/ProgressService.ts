/**
 * Service for tracking user progress and analytics
 */
export interface ProblemProgress {
    title: string
    slug: string
    difficulty: 'Easy' | 'Medium' | 'Hard'
    solvedAt: number
    timeSpent: number // in minutes
    hintsUsed: number
    language: string
    attempts: number
}

export interface UserStats {
    totalProblemsSolved: number
    problemsByDifficulty: {
        Easy: number
        Medium: number
        Hard: number
    }
    averageTimePerDifficulty: {
        Easy: number
        Medium: number
        Hard: number
    }
    mostUsedLanguage: string
    totalTimeSpent: number
    hintsUsed: number
    streak: number
    lastSolvedAt: number
}

export interface TopicStats {
    topic: string
    problemsSolved: number
    averageTime: number
    lastSolved: number
}

export class ProgressService {
    private static readonly STORAGE_KEY = 'leetcode_guider_progress'
    private static readonly STATS_KEY = 'leetcode_guider_stats'

    /**
     * Record a solved problem
     */
    static async recordSolvedProblem(progress: ProblemProgress): Promise<void> {
        try {
            const existingProgress = await this.getProgress()
            const updatedProgress = [...existingProgress, progress]

            await chrome.storage.local.set({
                [this.STORAGE_KEY]: updatedProgress
            })

            await this.updateStats(progress)
        } catch (error) {
            console.error('Error recording progress:', error)
        }
    }

    /**
     * Get all progress records
     */
    static async getProgress(): Promise<ProblemProgress[]> {
        try {
            const result = await chrome.storage.local.get([this.STORAGE_KEY])
            return result[this.STORAGE_KEY] || []
        } catch (error) {
            console.error('Error getting progress:', error)
            return []
        }
    }

    /**
     * Get user statistics
     */
    static async getStats(): Promise<UserStats> {
        try {
            const result = await chrome.storage.local.get([this.STORAGE_KEY, this.STATS_KEY])
            const progress: ProblemProgress[] = result[this.STORAGE_KEY] || []
            const cachedStats = result[this.STATS_KEY]

            if (cachedStats && this.isStatsRecent(cachedStats.lastUpdated)) {
                return cachedStats
            }

            const stats = this.calculateStats(progress)
            await chrome.storage.local.set({
                [this.STATS_KEY]: { ...stats, lastUpdated: Date.now() }
            })

            return stats
        } catch (error) {
            console.error('Error getting stats:', error)
            return this.getDefaultStats()
        }
    }

    /**
     * Get topic-based statistics
     */
    static async getTopicStats(): Promise<TopicStats[]> {
        try {
            const progress = await this.getProgress()
            const topicMap = new Map<string, { problems: ProblemProgress[], times: number[] }>()

            progress.forEach(problem => {
                // Extract topics from problem title or use difficulty as topic
                const topics = [problem.difficulty]

                topics.forEach(topic => {
                    if (!topicMap.has(topic)) {
                        topicMap.set(topic, { problems: [], times: [] })
                    }
                    topicMap.get(topic)!.problems.push(problem)
                    topicMap.get(topic)!.times.push(problem.timeSpent)
                })
            })

            return Array.from(topicMap.entries()).map(([topic, data]) => ({
                topic,
                problemsSolved: data.problems.length,
                averageTime: data.times.reduce((a, b) => a + b, 0) / data.times.length || 0,
                lastSolved: Math.max(...data.problems.map(p => p.solvedAt))
            })).sort((a, b) => b.problemsSolved - a.problemsSolved)
        } catch (error) {
            console.error('Error getting topic stats:', error)
            return []
        }
    }

    /**
     * Start a practice session timer
     */
    static startTimer(): number {
        return Date.now()
    }

    /**
     * End a practice session timer and return duration in minutes
     */
    static endTimer(startTime: number): number {
        return Math.round((Date.now() - startTime) / 60000) // Convert to minutes
    }

    /**
     * Get problems solved today
     */
    static async getTodayProgress(): Promise<ProblemProgress[]> {
        const progress = await this.getProgress()
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        return progress.filter(problem => {
            const problemDate = new Date(problem.solvedAt)
            problemDate.setHours(0, 0, 0, 0)
            return problemDate.getTime() === today.getTime()
        })
    }

    /**
     * Get weekly progress
     */
    static async getWeeklyProgress(): Promise<ProblemProgress[]> {
        const progress = await this.getProgress()
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)

        return progress.filter(problem => problem.solvedAt >= weekAgo.getTime())
    }

    /**
     * Clear all progress data
     */
    static async clearProgress(): Promise<void> {
        try {
            await chrome.storage.local.remove([this.STORAGE_KEY, this.STATS_KEY])
        } catch (error) {
            console.error('Error clearing progress:', error)
        }
    }

    /**
     * Export progress data
     */
    static async exportProgress(): Promise<string> {
        const progress = await this.getProgress()
        const stats = await this.getStats()

        return JSON.stringify({
            progress,
            stats,
            exportedAt: Date.now()
        }, null, 2)
    }

    /**
     * Import progress data
     */
    static async importProgress(data: string): Promise<void> {
        try {
            const parsed = JSON.parse(data)

            if (parsed.progress) {
                await chrome.storage.local.set({
                    [this.STORAGE_KEY]: parsed.progress
                })
            }

            if (parsed.stats) {
                await chrome.storage.local.set({
                    [this.STATS_KEY]: { ...parsed.stats, lastUpdated: Date.now() }
                })
            }
        } catch (error) {
            console.error('Error importing progress:', error)
            throw new Error('Invalid progress data format')
        }
    }

    private static async updateStats(_newProgress: ProblemProgress): Promise<void> {
        const progress = await this.getProgress()
        const stats = this.calculateStats(progress)

        await chrome.storage.local.set({
            [this.STATS_KEY]: { ...stats, lastUpdated: Date.now() }
        })
    }

    private static calculateStats(progress: ProblemProgress[]): UserStats {
        const totalProblemsSolved = progress.length
        const problemsByDifficulty = {
            Easy: progress.filter(p => p.difficulty === 'Easy').length,
            Medium: progress.filter(p => p.difficulty === 'Medium').length,
            Hard: progress.filter(p => p.difficulty === 'Hard').length
        }

        const averageTimePerDifficulty = {
            Easy: this.calculateAverageTime(progress.filter(p => p.difficulty === 'Easy')),
            Medium: this.calculateAverageTime(progress.filter(p => p.difficulty === 'Medium')),
            Hard: this.calculateAverageTime(progress.filter(p => p.difficulty === 'Hard'))
        }

        const languageCount = new Map<string, number>()
        progress.forEach(p => {
            languageCount.set(p.language, (languageCount.get(p.language) || 0) + 1)
        })

        const mostUsedLanguage = Array.from(languageCount.entries())
            .sort(([, a], [, b]) => b - a)[0]?.[0] || 'Unknown'

        const totalTimeSpent = progress.reduce((sum, p) => sum + p.timeSpent, 0)
        const hintsUsed = progress.reduce((sum, p) => sum + p.hintsUsed, 0)

        // Calculate streak
        const streak = this.calculateStreak(progress)

        const lastSolvedAt = progress.length > 0
            ? Math.max(...progress.map(p => p.solvedAt))
            : 0

        return {
            totalProblemsSolved,
            problemsByDifficulty,
            averageTimePerDifficulty,
            mostUsedLanguage,
            totalTimeSpent,
            hintsUsed,
            streak,
            lastSolvedAt
        }
    }

    private static calculateAverageTime(problems: ProblemProgress[]): number {
        if (problems.length === 0) return 0
        return problems.reduce((sum, p) => sum + p.timeSpent, 0) / problems.length
    }

    private static calculateStreak(progress: ProblemProgress[]): number {
        if (progress.length === 0) return 0

        const sortedProgress = progress.sort((a, b) => b.solvedAt - a.solvedAt)
        let streak = 0
        let currentDate = new Date()
        currentDate.setHours(0, 0, 0, 0)

        for (const problem of sortedProgress) {
            const problemDate = new Date(problem.solvedAt)
            problemDate.setHours(0, 0, 0, 0)

            const daysDiff = Math.floor((currentDate.getTime() - problemDate.getTime()) / (1000 * 60 * 60 * 24))

            if (daysDiff === streak) {
                streak++
                currentDate.setDate(currentDate.getDate() - 1)
            } else if (daysDiff > streak) {
                break
            }
        }

        return streak
    }

    private static isStatsRecent(lastUpdated: number): boolean {
        const oneHour = 60 * 60 * 1000
        return Date.now() - lastUpdated < oneHour
    }

    private static getDefaultStats(): UserStats {
        return {
            totalProblemsSolved: 0,
            problemsByDifficulty: { Easy: 0, Medium: 0, Hard: 0 },
            averageTimePerDifficulty: { Easy: 0, Medium: 0, Hard: 0 },
            mostUsedLanguage: 'Unknown',
            totalTimeSpent: 0,
            hintsUsed: 0,
            streak: 0,
            lastSolvedAt: 0
        }
    }
}

export default ProgressService
