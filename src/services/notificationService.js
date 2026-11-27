import { supabase } from '../lib/supabase';

export const notificationService = {
  getNotifications: async (userId) => {
    if (!userId) return [];
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(25);

      if (error) {
        console.warn('Notifications fetch note:', error.message);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Error in getNotifications:', err);
      return [];
    }
  },

  markAsRead: async (notificationId) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error marking notification as read:', err);
      return null;
    }
  },

  markAllAsRead: async (userId) => {
    if (!userId) return;
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      if (error) throw error;
      return true;
    } catch (err) {
      console.error('Error marking all notifications read:', err);
      return false;
    }
  },
};
