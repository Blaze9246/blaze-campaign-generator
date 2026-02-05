/**
 * Blaze Campaign Generator - Shopify Integration
 * Website copy publishing and product updates
 */

const axios = require('axios');

class ShopifyIntegration {
    constructor() {
        this.stores = new Map(); // Store API credentials
    }

    /**
     * Add store with API credentials
     */
    addStore(storeId, shopDomain, accessToken, storeName) {
        // Format shop domain
        const domain = shopDomain.includes('.myshopify.com') 
            ? shopDomain 
            : `${shopDomain}.myshopify.com`;

        this.stores.set(storeId, {
            domain,
            accessToken,
            storeName,
            baseURL: `https://${domain}/admin/api/2024-01`
        });
        
        console.log(`✅ Store added: ${storeName} (${domain})`);
        return true;
    }

    /**
     * Get headers for API requests
     */
    getHeaders(storeId) {
        const store = this.stores.get(storeId);
        if (!store) {
            throw new Error(`Store ${storeId} not found`);
        }

        return {
            'X-Shopify-Access-Token': store.accessToken,
            'Content-Type': 'application/json'
        };
    }

    /**
     * Test API connection
     */
    async testConnection(storeId) {
        try {
            const store = this.stores.get(storeId);
            const response = await axios.get(
                `${store.baseURL}/shop.json`,
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                shop: response.data.shop
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Get products from store
     */
    async getProducts(storeId, options = {}) {
        try {
            const store = this.stores.get(storeId);
            const { limit = 50, page = 1 } = options;

            const response = await axios.get(
                `${store.baseURL}/products.json?limit=${limit}&page=${page}`,
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                products: response.data.products
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Get single product
     */
    async getProduct(storeId, productId) {
        try {
            const store = this.stores.get(storeId);
            const response = await axios.get(
                `${store.baseURL}/products/${productId}.json`,
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                product: response.data.product
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Update product description
     */
    async updateProductDescription(storeId, productId, newDescription) {
        try {
            const store = this.stores.get(storeId);
            
            // First get current product to preserve other data
            const current = await this.getProduct(storeId, productId);
            if (!current.success) {
                return current;
            }

            // Update only description
            const response = await axios.put(
                `${store.baseURL}/products/${productId}.json`,
                {
                    product: {
                        id: productId,
                        body_html: newDescription
                    }
                },
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                product: response.data.product,
                message: 'Product description updated'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Update product title
     */
    async updateProductTitle(storeId, productId, newTitle) {
        try {
            const store = this.stores.get(storeId);

            const response = await axios.put(
                `${store.baseURL}/products/${productId}.json`,
                {
                    product: {
                        id: productId,
                        title: newTitle
                    }
                },
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                product: response.data.product,
                message: 'Product title updated'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Update product SEO
     */
    async updateProductSEO(storeId, productId, seoData) {
        try {
            const store = this.stores.get(storeId);

            const response = await axios.put(
                `${store.baseURL}/products/${productId}.json`,
                {
                    product: {
                        id: productId,
                        metafields_global_title_tag: seoData.title,
                        metafields_global_description_tag: seoData.description
                    }
                },
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                product: response.data.product,
                message: 'Product SEO updated'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Get pages (for homepage, about, etc.)
     */
    async getPages(storeId) {
        try {
            const store = this.stores.get(storeId);
            const response = await axios.get(
                `${store.baseURL}/pages.json`,
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                pages: response.data.pages
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Update page content
     */
    async updatePage(storeId, pageId, content) {
        try {
            const store = this.stores.get(storeId);

            const response = await axios.put(
                `${store.baseURL}/pages/${pageId}.json`,
                {
                    page: {
                        id: pageId,
                        body_html: content.body,
                        title: content.title || undefined
                    }
                },
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                page: response.data.page,
                message: 'Page updated'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Get themes
     */
    async getThemes(storeId) {
        try {
            const store = this.stores.get(storeId);
            const response = await axios.get(
                `${store.baseURL}/themes.json`,
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                themes: response.data.themes
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Update theme asset (for advanced users)
     */
    async updateThemeAsset(storeId, themeId, asset) {
        try {
            const store = this.stores.get(storeId);

            const response = await axios.put(
                `${store.baseURL}/themes/${themeId}/assets.json`,
                {
                    asset: {
                        key: asset.key,
                        value: asset.value
                    }
                },
                { headers: this.getHeaders(storeId) }
            );

            return {
                success: true,
                asset: response.data.asset,
                message: 'Theme asset updated'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.errors || error.message
            };
        }
    }

    /**
     * Publish website copy to Shopify
     */
    async publishWebsiteCopy(storeId, copyData) {
        const results = {
            successful: [],
            failed: []
        };

        // Update product if product copy
        if (copyData.productId && copyData.productDescription) {
            const result = await this.updateProductDescription(
                storeId, 
                copyData.productId, 
                copyData.productDescription
            );
            
            if (result.success) {
                results.successful.push({ type: 'product', id: copyData.productId });
            } else {
                results.failed.push({ type: 'product', error: result.error });
            }
        }

        // Update product SEO if provided
        if (copyData.productId && copyData.seo) {
            const result = await this.updateProductSEO(
                storeId,
                copyData.productId,
                copyData.seo
            );

            if (result.success) {
                results.successful.push({ type: 'seo', id: copyData.productId });
            } else {
                results.failed.push({ type: 'seo', error: result.error });
            }
        }

        // Update page if homepage/about copy
        if (copyData.pageId && copyData.pageContent) {
            const result = await this.updatePage(storeId, copyData.pageId, {
                body: copyData.pageContent,
                title: copyData.pageTitle
            });

            if (result.success) {
                results.successful.push({ type: 'page', id: copyData.pageId });
            } else {
                results.failed.push({ type: 'page', error: result.error });
            }
        }

        return {
            success: results.failed.length === 0,
            results
        };
    }

    /**
     * Create backup of current product (for safety)
     */
    async backupProduct(storeId, productId) {
        const result = await this.getProduct(storeId, productId);
        
        if (result.success) {
            return {
                success: true,
                backup: {
                    id: result.product.id,
                    title: result.product.title,
                    body_html: result.product.body_html,
                    metafields_global_title_tag: result.product.metafields_global_title_tag,
                    metafields_global_description_tag: result.product.metafields_global_description_tag,
                    backedUpAt: new Date().toISOString()
                }
            };
        }

        return result;
    }
}

// Export
module.exports = ShopifyIntegration;
