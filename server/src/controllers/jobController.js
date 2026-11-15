import { pool } from '../config/db.js';

export async function listJobs(_req, res, next) {
  try {
    const [rows] = await pool.query("SELECT * FROM jobs WHERE status = 'active' ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function getJob(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Job not found' });
    const [skills] = await pool.query(
      'SELECT skill_name AS name, minimum_proficiency AS minimumProficiency FROM job_skills WHERE job_id = ?',
      [req.params.id],
    );
    res.json({ ...rows[0], requiredSkills: skills });
  } catch (err) {
    next(err);
  }
}
