import { supabase } from '../lib/supabase';

export const FALLBACK_DEPARTMENTS = [
  { id: 'dept-elec', name: 'Electrical & Power Supply', description: 'Campus power distribution, street lighting, classroom points and substations' },
  { id: 'dept-plumb', name: 'Plumbing & Water Works', description: 'Water reservoirs, lab conduits, drinking coolers and restrooms' },
  { id: 'dept-sanit', name: 'Sanitation & Housekeeping', description: 'Campus cleanliness, waste management, hygiene and green zones' },
  { id: 'dept-civil', name: 'Civil & Infrastructure', description: 'Building structures, walkways, masonry, roofs and carpentry' },
  { id: 'dept-it', name: 'IT & Network Services', description: 'Campus WiFi, computer lab networking and educational technology' }
];

export const departmentService = {
  getDepartments: async () => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .order('name');

      if (error) {
        console.warn('Departments fetch notice (using campus wings):', error.message);
        return FALLBACK_DEPARTMENTS;
      }
      return (data && data.length > 0) ? data : FALLBACK_DEPARTMENTS;
    } catch {
      return FALLBACK_DEPARTMENTS;
    }
  },

  createDepartment: async ({ name, description }) => {
    const { data, error } = await supabase
      .from('departments')
      .insert({ name, description })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
