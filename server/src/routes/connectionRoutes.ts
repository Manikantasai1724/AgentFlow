import express from 'express';
import { protect } from '../middleware/auth';
import {
  getConnections,
  disconnectProvider,
  oauthCallback,
} from '../controllers/connectionController';

const router = express.Router();

router.use(protect);
router.post('/oauth/:provider', oauthCallback);
router.get('/', getConnections);
router.post('/disconnect/:provider', disconnectProvider);

export default router;
