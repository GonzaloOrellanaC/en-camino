import { Request, Response } from 'express';
import * as service from '../services/routeService';

export const createRoute = async (req: Request, res: Response) => {
  try {
    const r = await service.createRoute(req.body);
    res.status(201).json(r);
  } catch (err) {
    res.status(500).json({ error: 'unable to create route' });
  }
};

export const getStops = async (req: Request, res: Response) => {
  try {
    const stops = await service.getStops(req.params.routeId);
    res.json(stops);
  } catch (err) {
    res.status(500).json({ error: 'unable to fetch stops' });
  }
};

export const createRequest = async (req: Request, res: Response) => {
  try {
    const requestDoc = await service.createRequest(req.app, req.params.routeId, req.body);
    res.status(201).json(requestDoc);
  } catch (err) {
    res.status(500).json({ error: 'unable to create request' });
  }
};

export const acceptRequest = async (req: Request, res: Response) => {
  try {
    const reqDoc = await service.acceptRequest(req.params.reqId, req.body.driverId, req.app);
    res.json(reqDoc);
  } catch (err) {
    res.status(500).json({ error: 'unable to accept request' });
  }
};
