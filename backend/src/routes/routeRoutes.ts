import { Router } from 'express';
import * as controller from '../controllers/routeController';

const router = Router();

router.post('/', controller.createRoute);
router.get('/:routeId/stops', controller.getStops);
router.post('/:routeId/requests', controller.createRequest);
router.post('/:routeId/requests/:reqId/accept', controller.acceptRequest);

export default router;
