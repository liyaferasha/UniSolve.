import { supabase } from '../lib/supabase';

export const announcementService = {
  getAnnouncements: async (limit = 20) => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.warn('Announcements fetch notice:', error.message);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Error fetching announcements:', err);
      return [];
    }
  },

  createAnnouncement: async ({ title, content, category = 'General', is_urgent = false, created_by = null }) => {
    const { data, error } = await supabase
      .from('announcements')
      .insert({
        title: title.trim(),
        content: content.trim(),
        category,
        is_urgent,
        created_by,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  deleteAnnouncement: async (id) => {
    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  },
};
