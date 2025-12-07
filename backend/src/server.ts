// IMPORTANT: Load environment variables FIRST before any other imports
import dotenv from 'dotenv';
dotenv.config();

// Now import everything else
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import database from './config/database';
import rfpRoutes from './modules/rfp/rfp.routes';
import vendorRoutes from './modules/vendor/vendor.routes';
import proposalRoutes from './modules/proposal/proposal.routes';
import ollamaService from './services/ollama.service';
import { validateEmailConfig } from './services/email.config';
import emailPollerJob from './jobs/email-poller.job';

class Server {
  private app: Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = parseInt(process.env.PORT || '5000', 10);

    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // CORS
    this.app.use(cors());

    // Body parser
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging
    this.app.use((req, _res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  private initializeRoutes(): void {
    // Health check
    this.app.get('/health', async (_req: Request, res: Response) => {
      try {
        const ollamaHealthy = await ollamaService.healthCheck();
        const dbHealthy = database.getConnection().readyState === 1;

        res.status(200).json({
          success: true,
          timestamp: new Date().toISOString(),
          services: {
            api: 'healthy',
            database: dbHealthy ? 'healthy' : 'unhealthy',
            ollama: ollamaHealthy ? 'healthy' : 'unhealthy'
          }
        });
      } catch (error) {
        res.status(503).json({
          success: false,
          message: 'Service unhealthy',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    // API routes
    this.app.use('/api/rfp', rfpRoutes);
    this.app.use('/api/vendor', vendorRoutes);
    this.app.use('/api/proposal', proposalRoutes);

    // 404 handler
    this.app.use((_req: Request, res: Response) => {
      res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use((err: Error, _req: Request, res: Response, _next: any) => {
      console.error('Unhandled error:', err);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    });
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      console.log('🔌 Connecting to MongoDB...');
      await database.connect();

      // Check Ollama connection
      console.log('Checking Ollama connection...');
      const ollamaHealthy = await ollamaService.healthCheck();
      if (ollamaHealthy) {
        console.log(`✓ Ollama is running (model: ${ollamaService.getModel()})`);
      } else {
        console.warn('⚠ Ollama is not accessible - AI features will not work');
      }

      // Check email configuration
      console.log('Checking email configuration...');
      const emailConfigValidation = validateEmailConfig();
      if (emailConfigValidation.isValid) {
        if (emailConfigValidation.warnings.length > 0) {
          console.log('✓ Email configuration is complete but has warnings:');
          console.warn('   ⚠️', emailConfigValidation.warnings.join(', '));
          console.log('   Email polling will attempt to run but may fail with placeholder credentials');
        } else {
          console.log('✓ Email configuration is complete');
        }
      } else {
        console.warn('⚠ Email configuration incomplete - email polling disabled');
        console.warn('   Missing:', emailConfigValidation.missing.join(', '));
      }

      // Start server
      this.app.listen(this.port, () => {
        console.log('\n' + '='.repeat(60));
        console.log('RFP System Backend Server');
        console.log('='.repeat(60));
        console.log(`📍 Server running on: http://localhost:${this.port}`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🔗 Health check: http://localhost:${this.port}/health`);
        console.log('='.repeat(60) + '\n');
        console.log('Available endpoints:');
        console.log('\nRFP Endpoints:');
        console.log('  POST   /api/rfp/create - Create RFP from natural language');
        console.log('  GET    /api/rfp - Get all RFPs');
        console.log('  GET    /api/rfp/:id - Get RFP by ID');
        console.log('  PATCH  /api/rfp/:id/status - Update RFP status');
        console.log('  DELETE /api/rfp/:id - Delete RFP');
        console.log('\nVendor Endpoints:');
        console.log('  POST   /api/vendor - Create vendor');
        console.log('  GET    /api/vendor - Get all vendors');
        console.log('  GET    /api/vendor/stats - Get vendor statistics');
        console.log('  GET    /api/vendor/:id - Get vendor by ID');
        console.log('  PUT    /api/vendor/:id - Update vendor');
        console.log('  DELETE /api/vendor/:id - Delete vendor');
        console.log('\nProposal Endpoints:');
        console.log('  GET    /api/proposal/rfp/:rfpId - Get proposals for RFP');
        console.log('  GET    /api/proposal/:id - Get single proposal');
        console.log('  GET    /api/proposal - Get all proposals');
        console.log('  POST   /api/proposal/:id/analyze - Analyze proposal');
        console.log('  DELETE /api/proposal/:id - Delete proposal');
        console.log('\n' + '='.repeat(60) + '\n');

        // Start background jobs
        console.log('Starting background jobs...');
        emailPollerJob.start();
        console.log('Email poller job started (polls every 2 minutes)');
      });

    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
}

// Create and start server
const server = new Server();
server.start();

