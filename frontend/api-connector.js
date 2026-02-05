/**
 * Blaze Campaign Generator - API Connector
 * Connects frontend to backend API
 */

class APIConnector {
    constructor() {
        this.baseURL = window.location.origin.includes('localhost') 
            ? 'http://localhost:3000' 
            : window.location.origin;
    }

    /**
     * Generic API call
     */
    async call(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();

        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    /**
     * Scrape URL
     */
    async scrapeURL(url) {
        return this.call('/api/scrape', {
            method: 'POST',
            body: JSON.stringify({ url })
        });
    }

    /**
     * Generate campaign
     */
    async generateCampaign(productData, options) {
        return this.call('/api/generate', {
            method: 'POST',
            body: JSON.stringify({
                productData,
                ...options
            })
        });
    }

    /**
     * Generate images
     */
    async generateImages(userId, productData, styles, platform) {
        return this.call('/api/generate-images', {
            method: 'POST',
            body: JSON.stringify({
                userId,
                productData,
                styles,
                platform
            })
        });
    }

    /**
     * Publish to Omnisend
     */
    async publishToOmnisend(brandId, campaignData) {
        return this.call('/api/omnisend/publish', {
            method: 'POST',
            body: JSON.stringify({
                brandId,
                campaignData
            })
        });
    }

    /**
     * Publish to Shopify
     */
    async publishToShopify(storeId, copyData) {
        return this.call('/api/shopify/publish-copy', {
            method: 'POST',
            body: JSON.stringify({
                storeId,
                copyData
            })
        });
    }
}

// Export for use
const api = new APIConnector();
