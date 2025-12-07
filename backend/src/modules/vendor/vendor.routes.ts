import { Router } from 'express';
import vendorController from './vendor.controller';

const router = Router();

/**
 * GET /api/vendor/stats
 * Get vendor statistics
 */
router.get('/stats', vendorController.getStats.bind(vendorController));

/**
 * POST /api/vendor
 * Create a new vendor
 * Body: { name: string, email: string, contactName?: string, phone?: string }
 */
router.post('/', vendorController.create.bind(vendorController));

/**
 * GET /api/vendor
 * Get all vendors or search
 * Query params: ?search=term
 */
router.get('/', vendorController.getAll.bind(vendorController));

/**
 * GET /api/vendor/:id
 * Get vendor by ID
 */
router.get('/:id', vendorController.getById.bind(vendorController));

/**
 * PUT /api/vendor/:id
 * Update vendor
 * Body: { name?: string, email?: string, contactName?: string, phone?: string }
 */
router.put('/:id', vendorController.update.bind(vendorController));

/**
 * DELETE /api/vendor/:id
 * Delete vendor
 */
router.delete('/:id', vendorController.delete.bind(vendorController));

export default router;

