import { Router } from 'express';
import rfpController from './rfp.controller';

const router = Router();

/**
 * POST /api/rfp/create
 * Create RFP from user's natural language input
 * Body: { userInput: string }
 */
router.post('/create', rfpController.create.bind(rfpController));

/**
 * GET /api/rfp
 * Get all RFPs with optional status filter
 * Query params: ?status=ready|sent|closed
 */
router.get('/', rfpController.getAll.bind(rfpController));

/**
 * GET /api/rfp/:id
 * Get RFP by ID
 */
router.get('/:id', rfpController.getById.bind(rfpController));

/**
 * PATCH /api/rfp/:id/status
 * Update RFP status
 * Body: { status: string }
 */
router.patch('/:id/status', rfpController.updateStatus.bind(rfpController));

/**
 * PATCH /api/rfp/:id/email
 * Update RFP email body
 * Body: { emailBody: string }
 */
router.patch('/:id/email', rfpController.updateEmail.bind(rfpController));

/**
 * POST /api/rfp/:id/send
 * Send RFP to selected vendors
 * Body: { vendorIds: string[] }
 */
router.post('/:id/send', rfpController.sendToVendors.bind(rfpController));

/**
 * DELETE /api/rfp/:id
 * Delete RFP
 */
router.delete('/:id', rfpController.delete.bind(rfpController));

export default router;

