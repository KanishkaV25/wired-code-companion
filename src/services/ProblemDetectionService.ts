/**
 * Service for detecting and extracting LeetCode problem information from the current page
 */
export interface ProblemInfo {
    title: string
    slug: string
    difficulty: 'Easy' | 'Medium' | 'Hard' | null
    tags: string[]
    problemStatement: string
    url: string
}

export class ProblemDetectionService {
    /**
     * Extract problem information from the current LeetCode page
     */
    static extractProblemInfo(): ProblemInfo {
        const url = window.location.href
        const slug = this.extractSlugFromUrl(url)
        const title = this.extractTitle()
        const difficulty = this.extractDifficulty()
        const tags = this.extractTags()
        const problemStatement = this.extractProblemStatement()

        return {
            title,
            slug,
            difficulty,
            tags,
            problemStatement,
            url
        }
    }

    /**
     * Extract problem slug from URL
     */
    private static extractSlugFromUrl(url: string): string {
        const match = /\/problems\/([^/]+)/.exec(url)
        return match ? match[1] : 'unknown'
    }

    /**
     * Extract problem title from page
     */
    private static extractTitle(): string {
        // Try multiple selectors for the problem title
        const titleSelectors = [
            'h1[data-cy="question-title"]',
            '.css-v3d350',
            'h1',
            '[data-testid="question-title"]'
        ]

        for (const selector of titleSelectors) {
            const element = document.querySelector(selector)
            if (element && element.textContent) {
                return element.textContent.trim()
            }
        }

        // Fallback to URL slug
        const url = window.location.href
        const slug = this.extractSlugFromUrl(url)
        return slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
    }

    /**
     * Extract difficulty from page
     */
    private static extractDifficulty(): 'Easy' | 'Medium' | 'Hard' | null {
        const difficultySelectors = [
            '[data-cy="question-detail-main-tabs"] .text-difficulty-easy',
            '[data-cy="question-detail-main-tabs"] .text-difficulty-medium',
            '[data-cy="question-detail-main-tabs"] .text-difficulty-hard',
            '.css-10o4wqw',
            '[data-testid="question-difficulty"]'
        ]

        for (const selector of difficultySelectors) {
            const element = document.querySelector(selector)
            if (element && element.textContent) {
                const text = element.textContent.toLowerCase()
                if (text.includes('easy')) return 'Easy'
                if (text.includes('medium')) return 'Medium'
                if (text.includes('hard')) return 'Hard'
            }
        }

        return null
    }

    /**
     * Extract tags from page
     */
    private static extractTags(): string[] {
        const tagSelectors = [
            '[data-cy="question-detail-main-tabs"] .tag',
            '.css-1lrl1dk',
            '[data-testid="question-tags"] .tag'
        ]

        const tags: string[] = []

        for (const selector of tagSelectors) {
            const elements = document.querySelectorAll(selector)
            elements.forEach(element => {
                if (element.textContent) {
                    const tag = element.textContent.trim()
                    if (tag && !tags.includes(tag)) {
                        tags.push(tag)
                    }
                }
            })
        }

        return tags
    }

    /**
     * Extract problem statement from page
     */
    private static extractProblemStatement(): string {
        const statementSelectors = [
            '[data-cy="question-detail-main-tabs"] .content__u3I1',
            '.css-1h3l4w0',
            '[data-testid="question-content"]',
            '.question-content'
        ]

        for (const selector of statementSelectors) {
            const element = document.querySelector(selector)
            if (element && element.textContent) {
                return element.textContent.trim()
            }
        }

        // Fallback to meta description
        const metaDescription = document.querySelector('meta[name="description"]')
        if (metaDescription) {
            return metaDescription.getAttribute('content') || ''
        }

        return ''
    }

    /**
     * Check if current page is a LeetCode problem page
     */
    static isLeetCodeProblemPage(): boolean {
        const url = window.location.href
        return /leetcode\.com\/problems\/[^/]+/.test(url)
    }

    /**
     * Get current programming language from the editor
     */
    static getCurrentLanguage(): string {
        const languageSelectors = [
            'button[data-cy="lang-select"]',
            '.monaco-editor .view-lines',
            '[data-testid="lang-select"]'
        ]

        for (const selector of languageSelectors) {
            const element = document.querySelector(selector)
            if (element && element.textContent) {
                return element.textContent.trim()
            }
        }

        return 'Unknown'
    }

    /**
     * Get user's current code from the editor
     */
    static getCurrentCode(): string {
        const codeSelectors = [
            '.monaco-editor .view-line',
            '.CodeMirror-code',
            '[data-testid="code-editor"] .view-line'
        ]

        let code = ''
        for (const selector of codeSelectors) {
            const elements = document.querySelectorAll(selector)
            if (elements.length > 0) {
                code = Array.from(elements)
                    .map(el => el.textContent || '')
                    .join('\n')
                break
            }
        }

        return code.trim()
    }
}

export default ProblemDetectionService
