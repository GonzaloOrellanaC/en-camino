import { Router } from 'express';
import routeRoutes from './routeRoutes';

const router = Router();

router.use('/routes', routeRoutes);

export default router;
