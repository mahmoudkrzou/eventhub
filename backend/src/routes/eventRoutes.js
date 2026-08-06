import express from 'express';
import { getEventById } from '../controllers/eventController.js';

const router = express.Router();

router.get('/:id', getEventById);

export default router;