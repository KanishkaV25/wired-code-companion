import { ModalInterface } from '@/interface/ModalInterface'
import { ValidModel } from '@/constants/valid_modals'

import { GeminiAI_2_5_Flash_Lite } from '@/modals/modal/GeminiAI_1_5_pro'
import { GeminiAI_2_5_Flash } from '@/modals/modal/GeminiAI_2_5_Flash'
import { GeminiAI_2_5_Pro } from '@/modals/modal/GeminiAI_2_5_Pro'

/**
 * This object contains all the modals that are available in the extension.
 * @type {Record<ValidModel, ModalInterface>}
 */
export const modals: Record<ValidModel, ModalInterface> = {
  'gemini_2_5_flash_lite': new GeminiAI_2_5_Flash_Lite(),
  'gemini_2_5_flash': new GeminiAI_2_5_Flash(),
  'gemini_2_5_pro': new GeminiAI_2_5_Pro(),
}
