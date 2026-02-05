/**
 * Blaze Campaign Generator - Main API Server
 * Express server connecting all components
 */

const express = require('express');
const cors = require('cors');
const path = require('path');

// Import modules
const EcommerceScraper = require('./scrapers/ecommerce-scraper');
const CampaignGenerator = require('./ai/campaign-generator');
const OmnisendIntegration = require('./integrations/omnisend-api');
const NanoBananaIntegration = require('./integrations/nano-banana-api');
const ShopifyIntegration = require('./integrations/shopify-api');
const AuthManager = require('./auth');

// Initialize app
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize integrations
const scraper = new EcommerceScraper();
const generator = new CampaignGenerator();
const omnisend = new OmnisendIntegration();
const nanoBanana = new NanoBananaIntegration();
const shopify = new ShopifyIntegration();
const auth = new AuthManager();

// ==================== API ROUTES ====================

/**
 * Health check
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

/**
 * Scrape URL
 * POST /api/scrape
 */
app.post('/api/scrape', async (req, res) => {
    try {
        const { url } = req.body;
        
        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'URL is required'
            });
        }

        console.log(`🔍 Scraping: ${url}`);
        const result = await scraper.scrapeURL(url);
        
        res.json(result);

    } catch (error) {
        console.error('❌ Scrape error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate campaign
 * POST /api/generate
 */
app.post('/api/generate', async (req, res) => {
    try {
        const {
            productData,
            urlType = 'product',
            targetMonth = '',
            numVersions = 3
        } = req.body;

        if (!productData) {
            return res.status(400).json({
                success: false,
                error: 'Product data is required'
            });
        }

        console.log(`🎯 Generating campaign for: ${productData.title}`);
        
        const campaign = generator.generateCampaign(productData, {
            urlType,
            targetMonth,
            numVersions: parseInt(numVersions) || 3
        });

        res.json({
            success: true,
            campaign
        });

    } catch (error) {
        console.error('❌ Generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate images
 * POST /api/generate-images
 */
app.post('/api/generate-images', async (req, res) => {
    try {
        const { userId, productData, styles, platform } = req.body;

        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'User ID is required'
            });
        }

        console.log(`🎨 Generating images for: ${productData.title}`);
        
        const result = await nanoBanana.generateAdCreatives(userId, productData, {
            styles: styles || ['lifestyle', 'studio', 'dramatic'],
            platform: platform || 'facebook-feed'
        });

        res.json(result);

    } catch (error) {
        console.error('❌ Image generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Add Omnisend brand
 * POST /api/omnisend/add-brand
 */
app.post('/api/omnisend/add-brand', async (req, res) => {
    try {
        const { brandId, apiKey, brandName } = req.body;

        omnisend.addBrand(brandId, apiKey, brandName);

        // Test connection
        const test = await omnisend.testConnection(brandId);

        res.json({
            success: true,
            message: 'Brand added',
            connection: test
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Publish to Omnisend
 * POST /api/omnisend/publish
 */
app.post('/api/omnisend/publish', async (req, res) => {
    try {
        const { brandId, campaignData } = req.body;

        // Convert Blaze format to Omnisend format
        const omnisendFormat = omnisend.convertToOmnisendFormat(campaignData);

        // Create campaign as DRAFT
        const result = await omnisend.createCampaign(brandId, omnisendFormat);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Add Shopify store
 * POST /api/shopify/add-store
 */
app.post('/api/shopify/add-store', async (req, res) => {
    try {
        const { storeId, shopDomain, accessToken, storeName } = req.body;

        shopify.addStore(storeId, shopDomain, accessToken, storeName);

        // Test connection
        const test = await shopify.testConnection(storeId);

        res.json({
            success: true,
            message: 'Store added',
            connection: test
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Get Shopify products
 * GET /api/shopify/products/:storeId
 */
app.get('/api/shopify/products/:storeId', async (req, res) => {
    try {
        const { storeId } = req.params;
        const { limit, page } = req.query;

        const result = await shopify.getProducts(storeId, {
            limit: parseInt(limit) || 50,
            page: parseInt(page) || 1
        });

        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Publish website copy to Shopify
 * POST /api/shopify/publish-copy
 */
app.post('/api/shopify/publish-copy', async (req, res) => {
    try {
        const { storeId, copyData } = req.body;

        // Create backup first
        if (copyData.productId) {
            const backup = await shopify.backupProduct(storeId, copyData.productId);
            console.log('Backup created:', backup.success);
        }

        // Publish changes
        const result = await shopify.publishWebsiteCopy(storeId, copyData);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Add Nano Banana API key
 * POST /api/nanobanana/add-key
 */
app.post('/api/nanobanana/add-key', async (req, res) => {
    try {
        const { userId, apiKey } = req.body;

        // Validate key first
        const validation = await nanoBanana.validateKey(apiKey);

        if (validation.success && validation.valid) {
            nanoBanana.addUserKey(userId, apiKey);
            res.json({
                success: true,
                message: 'API key added and validated'
            });
        } else {
            res.status(400).json({
                success: false,
                error: validation.error || 'Invalid API key'
            });
        }

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Get prompt suggestions
 * GET /api/nanobanana/prompts/:productType
 */
app.get('/api/nanobanana/prompts/:productType', (req, res) => {
    const { productType } = req.params;
    
    const suggestions = nanoBanana.getPromptSuggestions(productType);
    
    res.json({
        success: true,
        suggestions
    });
});

// ==================== AUTH ROUTES ====================

/**
 * Register new user
 * POST /api/auth/register
 */
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email and password required'
            });
        }

        const result = await auth.register(email, password, name);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Login user
 * POST /api/auth/login
 */
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email and password required'
            });
        }

        const result = await auth.login(email, password);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Get current user (protected)
 * GET /api/auth/me
 */
app.get('/api/auth/me', auth.middleware(), async (req, res) => {
    try {
        const user = await auth.getUser(req.userId);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Update API keys (protected)
 * POST /api/auth/api-keys
 */
app.post('/api/auth/api-keys', auth.middleware(), async (req, res) => {
    try {
        const { nanoBanana, omnisend, shopify } = req.body;
        
        const result = await auth.updateApiKeys(req.userId, {
            nanoBanana,
            omnisend,
            shopify
        });

        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Logout
 * POST /api/auth/logout
 */
app.post('/api/auth/logout', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
        auth.logout(token);
    }
    
    res.json({ success: true });
});

/**
 * Serve frontend
 */
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server - bind to 0.0.0.0 to allow external access
app.listen(PORT, '0.0.0.0', () => {
    console.log(`
🔥 BLAZE CAMPAIGN GENERATOR
==========================
Server running on port ${PORT}

Endpoints:
  POST /api/scrape              - Scrape product URL
  POST /api/generate            - Generate campaign
  POST /api/generate-images     - Generate AI images
  POST /api/omnisend/publish    - Publish to Omnisend
  POST /api/shopify/publish-copy - Publish to Shopify
  
Frontend: http://localhost:${PORT}
External: http://72.62.213.119:${PORT}
    `);
});

module.exports = app;
