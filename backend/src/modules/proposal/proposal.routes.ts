import { Router } from 'express';
import proposalController from './proposal.controller';

const router = Router();

/**
 * GET /api/proposal/rfp/:rfpId
 * Get all proposals for an RFP
 */
router.get('/rfp/:rfpId', proposalController.getByRfpId.bind(proposalController));

/**
 * GET /api/proposal/stats/:rfpId
 * Get proposal statistics for an RFP
 */
router.get('/stats/:rfpId', proposalController.getStats.bind(proposalController));

/**
 * GET /api/proposal
 * Get all proposals with optional filters
 * Query params: ?rfpId=...&vendorId=...&processingStatus=...
 */
router.get('/', proposalController.getAll.bind(proposalController));

/**
 * GET /api/proposal/:id
 * Get single proposal by ID
 */
router.get('/:id', proposalController.getById.bind(proposalController));

/**
 * POST /api/proposal/:id/analyze
 * Manually trigger analysis for a proposal
 */
router.post('/:id/analyze', proposalController.analyze.bind(proposalController));

/**
 * DELETE /api/proposal/:id
 * Delete a proposal
 */
router.delete('/:id', proposalController.delete.bind(proposalController));

export default router;

