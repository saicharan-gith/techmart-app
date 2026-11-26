import { Router } from 'express';
import { resourceController } from '../controllers/resourceController.js';

export function createResourceRouter(service, resource) {
  const router = Router();
  const controller = resourceController(service, resource);
  const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

  router.get('/', asyncHandler(controller.list));
  router.get('/:id', asyncHandler(controller.get));
  router.post('/', asyncHandler(controller.create));
  router.put('/:id', asyncHandler(controller.update));
  router.delete('/:id', asyncHandler(controller.remove));
  return router;
}
