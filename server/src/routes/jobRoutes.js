import { Router } from 'express';
import { listJobs, getJob } from '../controllers/jobController.js';

const router = Router();
router.get('/', listJobs);
router.get('/:id', getJob);

export default router;
