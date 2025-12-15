/**
 * Configuration constants for the extension
 */

// Default model selection - can be overridden by environment variables
export const DEFAULT_MODEL = 'gemini_2_5_flash_lite'

// Model performance tiers
export const MODEL_TIERS = {
    LITE: 'gemini_2_5_flash_lite',    // Fastest, most cost-effective
    FLASH: 'gemini_2_5_flash',       // Balanced performance
    PRO: 'gemini_2_5_pro',           // Most capable, higher cost
} as const

// Environment-based model selection
export const getDefaultModel = (): string => {
    // For Chrome extensions, we'll use Chrome storage instead of process.env
    // This will be handled in the component
    return DEFAULT_MODEL
}

// Model descriptions for UI
export const MODEL_DESCRIPTIONS = {
    'gemini_2_5_flash_lite': {
        name: 'Gemini 2.5 Flash Lite',
        description: 'Fastest response, perfect for quick hints',
        speed: '⚡ Very Fast',
        cost: '💰 Lowest Cost',
        useCase: 'Quick feedback and simple hints'
    },
    'gemini_2_5_flash': {
        name: 'Gemini 2.5 Flash',
        description: 'Balanced performance and capability',
        speed: '🚀 Fast',
        cost: '💰💰 Moderate Cost',
        useCase: 'General problem-solving guidance'
    },
    'gemini_2_5_pro': {
        name: 'Gemini 2.5 Pro',
        description: 'Most capable for complex problems',
        speed: '🐌 Slower',
        cost: '💰💰💰 Higher Cost',
        useCase: 'Complex algorithms and detailed analysis'
    }
} as const
