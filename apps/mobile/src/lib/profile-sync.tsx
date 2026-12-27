import { useEffect } from 'react';
import { usePrefs, type Prefs } from './prefs';
import { useStore } from './store';
import { supabase } from './supabase';

type ProfileFields = Pick<Prefs, 'name' | 'mobile' | 'city'>;

/** Push name/mobile/city to the signed-in user's profile row. No-op in local mode. */
export async function saveProfileToCloud(p: ProfileFields) {
  if (!supabase) return;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from('profiles').update({ display_name: p.name || null, mobile: p.mobile || null, city: p.city || null }).eq('id', data.user.id);
}

/** On sign-in, fill the device profile from the account (the account wins where it has a value). */
export function ProfileSync() {
  const { session } = useStore();
  const { setPrefs } = usePrefs();
  const uid = session?.user.id;
  useEffect(() => {
    if (!supabase || !uid) return;
    supabase.from('profiles').select('display_name, mobile, city').eq('id', uid).maybeSingle().then(({ data }) => {
      if (!data) return;
      const patch: Partial<Prefs> = {};
      if (data.display_name) patch.name = data.display_name;
      if (data.mobile) patch.mobile = data.mobile;
      if (data.city) patch.city = data.city;
      if (Object.keys(patch).length) setPrefs(patch);
    });
  }, [uid]);
  return null;
}
