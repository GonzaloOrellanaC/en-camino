import { Application } from 'express';
import RouteModel from '../models/Route';
import RequestModel from '../models/Request';

export const createRoute = async (data: any) => {
  return RouteModel.create(data);
};

export const getStops = async (routeId: string) => {
  const route = await RouteModel.findById(routeId);
  if (!route) throw new Error('route not found');
  return route.stops;
};

export const createRequest = async (app: Application, routeId: string, body: any) => {
  const { passengerId, stopId } = body;
  const route = await RouteModel.findById(routeId);
  if (!route) throw new Error('route not found');

  const stop = route.stops.id(stopId) || route.stops.find((s: any) => s._id?.toString() === stopId);
  if (!stop || !stop.enabled) throw new Error('stop not enabled or not found');

  const requestDoc = await RequestModel.create({ passengerId, stopId, routeId });

  const io = (app as any).locals.io;
  const driverRoom = `driver:${route.driverId}`;
  io.to(driverRoom).emit('request:new', { request: requestDoc });

  return requestDoc;
};

export const acceptRequest = async (reqId: string, driverId: string, app: Application) => {
  const reqDoc = await RequestModel.findById(reqId);
  if (!reqDoc) throw new Error('request not found');
  reqDoc.status = 'accepted';
  reqDoc.acceptedBy = driverId;
  await reqDoc.save();

  const io = (app as any).locals.io;
  io.to(`passenger:${reqDoc.passengerId}`).emit('request:accepted', { request: reqDoc });

  return reqDoc;
};
