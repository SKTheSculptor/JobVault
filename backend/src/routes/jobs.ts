import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Apply auth middleware to all job routes
router.use(authMiddleware);

// Get all jobs for the authenticated user
router.get('/', async (req: any, res) => {
  const { data, error } = await supabaseAdmin
    .from('jobs')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
});

// Create a new job
router.post('/', async (req: any, res) => {
  const { company_name, job_role, status, applied_date, notes } = req.body;
  
  const { data, error } = await supabaseAdmin
    .from('jobs')
    .insert([
      { 
        user_id: req.user.id, 
        company_name, 
        job_role, 
        status, 
        applied_date, 
        notes 
      }
    ])
    .select();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data[0]);
});

// Update a job
router.put('/:id', async (req: any, res) => {
  const { id } = req.params;
  const updates = req.body;

  const { data, error } = await supabaseAdmin
    .from('jobs')
    .update(updates)
    .eq('id', id)
    .eq('user_id', req.user.id)
    .select();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data[0]);
});

// Delete a job
router.delete('/:id', async (req: any, res) => {
  const { id } = req.params;

  const { error } = await supabaseAdmin
    .from('jobs')
    .delete()
    .eq('id', id)
    .eq('user_id', req.user.id);

  if (error) return res.status(400).json({ error: error.message });
  res.status(204).send();
});

export default router;
