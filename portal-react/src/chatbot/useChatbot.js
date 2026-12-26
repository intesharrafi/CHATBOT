import { useSyncExternalStore } from 'react';
import { portalApi } from '../api/portalApi.js';
import { createEngine } from './engine.js';
import { reel } from './characters/reel.jsx';
import { encore } from './characters/encore.jsx';

// One engine for the whole website.
export const chatbot = createEngine({
  characters: [reel, encore],
  api: portalApi,
  sessionMinutes: 3, // minutes without activity before the chat resets; 0 = never
});

// Gives a component the chatbot and redraws it whenever the chat changes.
export function useChatbot() {
  useSyncExternalStore(chatbot.subscribe, chatbot.getVersion);
  return chatbot;
}
