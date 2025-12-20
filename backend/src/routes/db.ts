import express from 'express';
import {
  testConnection,
  getConnectionInfo,
  validateDatabaseUrl,
} from '../lib/db';

const router = express.Router();

/**
 * GET /api/db/test
 * Test database connection endpoint
 */
router.get('/test', async (req, res) => {
  try {
    // Validate DATABASE_URL
    const isValid = validateDatabaseUrl();
    if (!isValid) {
      return res.status(500).json({
        success: false,
        error: 'DATABASE_URL is not set or invalid',
        connectionInfo: getConnectionInfo(),
      });
    }

    // Get connection info
    const connectionInfo = getConnectionInfo();

    try {
      // Test the connection
      const result = await testConnection();
      
      return res.json({
        success: true,
        message: 'Database connection successful',
        connectionInfo,
        testResult: result,
        timestamp: new Date().toISOString(),
      });
    } catch (connectionError: unknown) {
      const error = connectionError as Error;
      console.error('Database connection test failed:', connectionError);
      
      return res.status(500).json({
        success: false,
        error: 'Database connection failed',
        details: error.message,
        connectionInfo,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Database test endpoint error:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;