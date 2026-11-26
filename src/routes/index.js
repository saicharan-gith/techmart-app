import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import { categoriesService, customersService, ordersService, productsService } from '../services/dataServices.js';
import { createResourceRouter } from './resourceRoutes.js';

const router = Router();
const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.get('/dashboard', asyncHandler(getDashboard));
router.use('/products', createResourceRouter(productsService, 'products'));
router.use('/categories', createResourceRouter(categoriesService, 'categories'));
router.use('/customers', createResourceRouter(customersService, 'customers'));
router.use('/orders', createResourceRouter(ordersService, 'orders'));
export default router;
