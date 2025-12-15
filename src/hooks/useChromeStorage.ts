import { ValidModel } from '@/constants/valid_modals'

export const useChromeStorage = () => {
  return {
    setKeyModel: async (apiKey: string, model: ValidModel) => {
      // Store API key for the specific model
      await chrome.storage.local.set({ [model]: apiKey })
      // Also store a global API key for backward compatibility
      await chrome.storage.local.set({ 'gemini_api_key': apiKey })
    },

    getKeyModel: async (model: ValidModel) => {
      const result = await chrome.storage.local.get([model, 'gemini_api_key'])
      // Try model-specific key first, then fallback to global key
      const apiKey = result[model] || result['gemini_api_key']
      return { model: model, apiKey: apiKey || null }
    },

    setSelectModel: async (model: ValidModel) => {
      await chrome.storage.local.set({ ['selectedModel']: model })
    },

    selectModel: async () => {
      const result = await chrome.storage.local.get('selectedModel')
      return result['selectedModel'] as ValidModel
    },

    // Clear all stored data (useful for debugging)
    clearAll: async () => {
      await chrome.storage.local.clear()
    },
  }
}
