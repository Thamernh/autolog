import { Platform } from 'react-native';
import { parseUtterance, type Extraction, type Locale } from '@autolog/core';
import { supabase } from './supabase';

export interface VoiceResult { transcript: string; extraction: Extraction; engine: 'server' | 'device' }

/**
 * Sends audio (or typed text) to the `voice-extract` edge function, which runs
 * speech-to-text and structured extraction server-side. Falls back to the
 * on-device rule parser for typed text when offline or not signed in.
 */
export async function understand(input: { audioUri?: string; text?: string }, ctx: { lang: Locale; today: string; vehicles: { id: string; label: string }[] }): Promise<VoiceResult> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (supabase && session) {
    try {
      const form = new FormData();
      if (input.audioUri) {
        if (Platform.OS === 'web') {
          const blob = await (await fetch(input.audioUri)).blob();
          form.append('audio', blob, 'note.webm');
        } else {
          form.append('audio', { uri: input.audioUri, name: 'note.m4a', type: 'audio/m4a' } as any);
        }
      }
      if (input.text) form.append('text', input.text);
      form.append('context', JSON.stringify(ctx));
      const { data, error } = await supabase.functions.invoke('voice-extract', { body: form });
      if (error) throw error;
      return { transcript: data.transcript, extraction: data.extraction, engine: 'server' };
    } catch (e) {
      if (!input.text) throw e;
    }
  }
  if (!input.text) throw new Error('offline');
  return { transcript: input.text, extraction: parseUtterance(input.text, ctx.today), engine: 'device' };
}
