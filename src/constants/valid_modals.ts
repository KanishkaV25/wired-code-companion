/**
 * List of valid models that can be used in the application.
 */
export const VALID_MODELS = [
  {
    model: 'gemini-2.5-flash-lite',
    name: 'gemini_2_5_flash_lite',
    display: 'Gemini 2.5 Flash Lite',
  },
  {
    model: 'gemini-2.5-flash',
    name: 'gemini_2_5_flash',
    display: 'Gemini 2.5 Flash',
  },
  {
    model: 'gemini-2.5-pro',
    name: 'gemini_2_5_pro',
    display: 'Gemini 2.5 Pro',
  },
] as const

/**
 * Type of valid models that can be used in the application.
 * Derived from the `name` field of VALID_MODELS.
 */
export type ValidModel = typeof VALID_MODELS[number]['name']

// Helper to get a list of display names (optional)
export const MODEL_DISPLAY_NAMES = VALID_MODELS.map((m) => m.display)

