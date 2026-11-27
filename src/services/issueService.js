import { supabase } from '../lib/supabase';

export const issueService = {
  // Fetch issues with flexible filters
  getIssues: async ({ userId = null, status = null, category = null, departmentId = null, limit = 50 } = {}) => {
    try {
      let query = supabase
        .from('issues')
        .select(`
          *,
          profiles:user_id (id, full_name, email),
          departments:department_id (id, name),
          issue_updates (*),
          issue_attachments (*)
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (userId) {
        query = query.eq('user_id', userId);
      }
      if (status && status !== 'All') {
        query = query.eq('status', status.toLowerCase().replace(' ', '_'));
      }
      if (category && category !== 'All Categories') {
        query = query.eq('category', category);
      }
      if (departmentId && departmentId !== 'All') {
        query = query.eq('department_id', departmentId);
      }

      const { data, error } = await query;
      if (error) {
        console.warn('Issues query note:', error.message);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error('Error fetching issues:', err);
      return [];
    }
  },

  // Get a single issue by ID
  getIssueById: async (id) => {
    try {
      const { data, error } = await supabase
        .from('issues')
        .select(`
          *,
          profiles:user_id (id, full_name, email),
          departments:department_id (id, name),
          issue_updates (
            id,
            old_status,
            new_status,
            message,
            created_at,
            updated_by,
            profiles:updated_by (full_name, role)
          ),
          issue_attachments (*)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Error fetching issue by ID:', err);
      return null;
    }
  },

  // Upload an image attachment to Supabase Storage
  uploadAttachment: async (file) => {
    if (!file) return null;
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const filePath = `reports/${fileName}`;

    // Try 'issue-attachments', fallback to 'issue-images'
    let bucketName = 'issue-attachments';
    let { error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error && error.message?.includes('bucket')) {
      bucketName = 'issue-images';
      const retry = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, { cacheControl: '3600', upsert: false });
      error = retry.error;
    }

    if (error) {
      console.warn('Storage upload note:', error.message);
      // If bucket is not accessible or storage not configured yet, convert to data URL as safe local fallback
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(file);
      });
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || null;
  },

  // Create a new issue report
  createIssue: async (issueData, imageFile, user) => {
    if (!user) throw new Error('You must be logged in to report an issue.');

    let uploadedImageUrl = null;
    if (imageFile) {
      uploadedImageUrl = await issueService.uploadAttachment(imageFile);
    }

    const reportNumber = `UNI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newIssuePayload = {
      report_number: reportNumber,
      user_id: user.id,
      title: issueData.title.trim(),
      description: issueData.description.trim(),
      category: issueData.category,
      location: issueData.location,
      building: issueData.building || null,
      room: issueData.room || null,
      priority: issueData.priority || 'medium',
      status: 'pending',
      department_id: issueData.department_id || null,
      image_url: uploadedImageUrl,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('issues')
      .insert(newIssuePayload)
      .select()
      .single();

    if (error) {
      console.error('Failed to insert issue into database:', error);
      throw error;
    }

    // Create initial audit log in issue_updates
    try {
      await supabase.from('issue_updates').insert({
        issue_id: data.id,
        updated_by: user.id,
        old_status: null,
        new_status: 'pending',
        message: 'Ticket submitted and logged on campus portal',
      });
    } catch (logErr) {
      console.warn('Initial issue_update note:', logErr);
    }

    // Create confirmation notification
    try {
      await supabase.from('notifications').insert({
        user_id: user.id,
        issue_id: data.id,
        title: `Report Submitted (${reportNumber})`,
        message: `Your report "${data.title}" has been successfully logged.`,
      });
    } catch (notifErr) {
      console.warn('Notification insert note:', notifErr);
    }

    return data;
  },

  // Update status and/or department assignment
  updateIssueStatus: async (issueId, newStatus, message = '', departmentId = null, user = null) => {
    const updatePayload = {
      status: newStatus.toLowerCase().replace(' ', '_'),
      updated_at: new Date().toISOString(),
    };
    if (departmentId) {
      updatePayload.department_id = departmentId;
    }

    const { data, error } = await supabase
      .from('issues')
      .update(updatePayload)
      .eq('id', issueId)
      .select()
      .single();

    if (error) throw error;

    // Insert update log
    try {
      await supabase.from('issue_updates').insert({
        issue_id: issueId,
        updated_by: user?.id || null,
        new_status: newStatus,
        message: message || `Status updated to ${newStatus}`,
      });
    } catch (logErr) {
      console.warn('issue_updates insert note:', logErr);
    }

    return data;
  },

  // Calculate dynamic stats from actual database records
  getStats: async (userId = null) => {
    try {
      let query = supabase.from('issues').select('status, category');
      if (userId) {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;
      if (error || !data) {
        return {
          total: 0,
          pending: 0,
          inProgress: 0,
          resolved: 0,
          resolutionRate: 0,
          byCategory: {
            Electricity: 0,
            Cleanliness: 0,
            Water: 0,
            Infrastructure: 0,
          },
        };
      }

      const total = data.length;
      const pending = data.filter(i => i.status === 'pending').length;
      const inProgress = data.filter(i => i.status === 'in_progress').length;
      const resolved = data.filter(i => ['resolved', 'closed'].includes(i.status)).length;
      const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

      const byCategory = {
        Electricity: data.filter(i => i.category === 'Electricity').length,
        Cleanliness: data.filter(i => i.category === 'Cleanliness').length,
        Water: data.filter(i => i.category === 'Water').length,
        Infrastructure: data.filter(i => i.category === 'Infrastructure').length,
      };

      return {
        total,
        pending,
        inProgress,
        resolved,
        resolutionRate,
        byCategory,
      };
    } catch {
      return {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        resolutionRate: 0,
        byCategory: { Electricity: 0, Cleanliness: 0, Water: 0, Infrastructure: 0 },
      };
    }
  },
};
