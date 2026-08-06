import express from 'express';
import { getTopVenues } from '../controllers/statsController.js';

const router = express.Router();

router.get('/top-venues', getTopVenues);

export default router;