
import { ServiceRequest } from '../types';

export const getRequests = (): ServiceRequest[] => {
  const requests = JSON.parse(localStorage.getItem("qb_requests") || "[]");
  return requests;
};

export const saveRequests = (requests: ServiceRequest[]) => {
  localStorage.setItem("qb_requests", JSON.stringify(requests));
  window.dispatchEvent(new Event("requestsUpdated"));
  
  // Broadcast to other tabs
  const qbChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('qb_sync') : null;
  qbChannel?.postMessage({ key: 'qb_requests', value: JSON.stringify(requests) });
  qbChannel?.close();
};

export const addRequestToStorage = (request: ServiceRequest) => {
  const requests = getRequests();
  const updatedRequests = [request, ...requests];
  saveRequests(updatedRequests);
};
