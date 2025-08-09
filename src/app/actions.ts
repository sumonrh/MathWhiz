'use server';

import { adjustDifficulty, type AdjustDifficultyInput } from '@/ai/flows/adjust-difficulty-dynamically';
import { generatePersonalizedTips, type PersonalizedTipsInput } from '@/ai/flows/generate-personalized-tips';

export async function adjustDifficultyAction(input: AdjustDifficultyInput) {
  try {
    const result = await adjustDifficulty(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in adjustDifficultyAction:', error);
    return { success: false, error: 'Failed to adjust difficulty.' };
  }
}

export async function getPersonalizedTipsAction(input: PersonalizedTipsInput) {
  try {
    const result = await generatePersonalizedTips(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in getPersonalizedTipsAction:', error);
    return { success: false, error: 'Failed to generate tips.' };
  }
}
