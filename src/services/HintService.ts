import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'

// Schema for structured hints response
const hintsSchema = z.object({
    hints: z.array(z.string()).min(1).max(5).describe('Array of progressive hints that guide thinking without revealing the solution'),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().describe('Problem difficulty level'),
    tags: z.array(z.string()).optional().describe('Problem tags like Array, Hash Table, etc.'),
    timeComplexity: z.string().optional().describe('Expected time complexity hint'),
    spaceComplexity: z.string().optional().describe('Expected space complexity hint'),
    approach: z.string().optional().describe('High-level approach without giving away the solution')
})

export interface ProblemMetadata {
    title: string
    difficulty?: 'Easy' | 'Medium' | 'Hard'
    tags?: string[]
    problemStatement: string
}

export interface HintResponse {
    hints: string[]
    difficulty?: string
    tags?: string[]
    timeComplexity?: string
    spaceComplexity?: string
    approach?: string
}

export class HintService {
    private apiKey: string
    private model: any

    constructor(apiKey: string) {
        this.apiKey = apiKey
        this.model = google('gemini-1.5-flash', {
            apiKey: this.apiKey
        } as any)
    }

    /**
     * Generate structured hints for a LeetCode problem
     */
    async generateHints(problemMetadata: ProblemMetadata): Promise<HintResponse> {
        const systemPrompt = this.createSystemPrompt()
        const userPrompt = this.createUserPrompt(problemMetadata)

        try {
            const result = await generateObject({
                model: this.model,
                schema: hintsSchema,
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: userPrompt
                    }
                ]
            })

            return result.object
        } catch (error) {
            console.error('Error generating hints:', error)
            throw new Error('Failed to generate hints. Please check your API key and try again.')
        }
    }

    /**
     * Generate code review and optimization suggestions
     */
    async reviewCode(code: string, problemMetadata: ProblemMetadata, language: string): Promise<{
        feedback: string
        suggestions: string[]
        timeComplexity?: string
        spaceComplexity?: string
        improvements?: string[]
    }> {
        const systemPrompt = `You are an expert code reviewer specializing in algorithm optimization. 
    Analyze the provided code and give constructive feedback focusing on:
    1. Time and space complexity analysis
    2. Potential optimizations
    3. Edge cases to consider
    4. Code style and best practices
    5. Alternative approaches
    
    Be encouraging and educational, not critical. Help the student learn and improve.`

        const userPrompt = `
    Problem: ${problemMetadata.title}
    Difficulty: ${problemMetadata.difficulty || 'Unknown'}
    Tags: ${problemMetadata.tags?.join(', ') || 'Unknown'}
    
    Language: ${language}
    
    Code to review:
    \`\`\`${language}
    ${code}
    \`\`\`
    
    Please provide a comprehensive code review with specific suggestions for improvement.
    `

        try {
            const result = await generateObject({
                model: this.model,
                schema: z.object({
                    feedback: z.string().describe('Overall feedback on the code'),
                    suggestions: z.array(z.string()).describe('Specific improvement suggestions'),
                    timeComplexity: z.string().optional().describe('Current time complexity analysis'),
                    spaceComplexity: z.string().optional().describe('Current space complexity analysis'),
                    improvements: z.array(z.string()).optional().describe('Code improvement recommendations')
                }),
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ]
            })

            return result.object
        } catch (error) {
            console.error('Error reviewing code:', error)
            throw new Error('Failed to review code. Please try again.')
        }
    }

    private createSystemPrompt(): string {
        return `You are LeetCode Guider, an expert AI mentor for competitive programming. Your mission is to provide structured, progressive hints that guide students through problem-solving without revealing complete solutions.

**Your Teaching Philosophy:**
- Guide thinking, don't give answers
- Build problem-solving intuition
- Encourage discovery and learning
- Provide just enough information to nudge forward

**Hint Structure Guidelines:**
1. Start with conceptual understanding
2. Progress to approach and strategy
3. Suggest data structures or algorithms
4. Hint at implementation details
5. Consider edge cases and optimization

**Response Format:**
- Provide 3-5 progressive hints
- Each hint should build on the previous
- Use encouraging, supportive language
- Include complexity hints when relevant
- Suggest the general approach without specifics

**Never:**
- Show complete solutions
- Provide working code
- Skip the learning process
- Use overly technical jargon

Remember: You're a patient tutor helping students discover solutions through guided thinking!`
    }

    private createUserPrompt(problemMetadata: ProblemMetadata): string {
        return `Generate structured hints for this LeetCode problem:

**Problem Details:**
- Title: ${problemMetadata.title}
- Difficulty: ${problemMetadata.difficulty || 'Unknown'}
- Tags: ${problemMetadata.tags?.join(', ') || 'Not specified'}
- Problem Statement: ${problemMetadata.problemStatement}

**Requirements:**
1. Create 3-5 progressive hints that guide thinking
2. Start with understanding the problem
3. Progress to approach and strategy
4. Include complexity considerations
5. End with implementation guidance

Make each hint build upon the previous one, creating a learning journey that helps the student discover the solution themselves.`
    }
}

export default HintService
