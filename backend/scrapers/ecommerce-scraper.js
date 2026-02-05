/**
 * Blaze Campaign Generator - URL Scraper
 * Extracts product/store data from e-commerce URLs
 */

const axios = require('axios');
const cheerio = require('cheerio');

class EcommerceScraper {
    constructor() {
        this.platforms = {
            shopify: this.scrapeShopify.bind(this),
            woocommerce: this.scrapeWooCommerce.bind(this),
            generic: this.scrapeGeneric.bind(this)
        };
    }

    /**
     * Detect URL type and scrape accordingly
     */
    async scrapeURL(url) {
        console.log(`🔍 Scraping: ${url}`);
        
        try {
            const response = await axios.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                },
                timeout: 10000
            });
            
            const $ = cheerio.load(response.data);
            const platform = this.detectPlatform($, url);
            
            console.log(`📦 Platform detected: ${platform}`);
            
            const data = await this.platforms[platform]($, url);
            
            // Extract images regardless of platform
            data.images = this.extractImages($, platform);
            
            return {
                success: true,
                platform,
                urlType: this.detectURLType(url),
                data
            };
            
        } catch (error) {
            console.error('❌ Scraping error:', error.message);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Detect e-commerce platform
     */
    detectPlatform($, url) {
        // Check for Shopify
        if ($('[data-shopify]').length || 
            $('meta[name="shopify-checkout-api-token"]').length ||
            url.includes('.myshopify.com') ||
            $('script').text().includes('Shopify')) {
            return 'shopify';
        }
        
        // Check for WooCommerce
        if ($('.woocommerce').length || 
            $('body').hasClass('woocommerce') ||
            $('script').text().includes('wc_add_to_cart_params')) {
            return 'woocommerce';
        }
        
        return 'generic';
    }

    /**
     * Detect if URL is store, collection, or product
     */
    detectURLType(url) {
        const patterns = {
            product: /\/products\/|\/product\//i,
            collection: /\/collections\/|\/category\/|\/shop\//i,
            store: /^https?:\/\/[^\/]+\/?$/
        };
        
        if (patterns.product.test(url)) return 'product';
        if (patterns.collection.test(url)) return 'collection';
        if (patterns.store.test(url)) return 'store';
        return 'page';
    }

    /**
     * Shopify-specific scraping
     */
    async scrapeShopify($, url) {
        const data = {
            title: this.cleanText($('h1').first().text() || $('title').text()),
            description: this.cleanText($('[data-product-description]').text() || 
                         $('.product-description').text() ||
                         $('meta[name="description"]').attr('content')),
            price: this.extractPrice($),
            vendor: $('meta[property="og:brand"]').attr('content') || 
                    $('.product-vendor').text(),
            type: $('meta[property="og:type"]').attr('content'),
            tags: [],
            variants: []
        };
        
        // Extract variants
        $('[data-variant]').each((i, el) => {
            data.variants.push({
                title: $(el).find('.variant-title').text(),
                price: $(el).find('.variant-price').text()
            });
        });
        
        // Extract tags
        $('.product-tags a, [data-product-tags] a').each((i, el) => {
            data.tags.push($(el).text().trim());
        });
        
        return data;
    }

    /**
     * WooCommerce-specific scraping
     */
    async scrapeWooCommerce($, url) {
        const data = {
            title: this.cleanText($('.product-title').text() || $('h1').text()),
            description: this.cleanText($('.woocommerce-product-details__short-description').text() ||
                         $('.product-description').text()),
            price: this.extractPrice($),
            vendor: $('.product-brand').text() || $('.posted_in a').first().text(),
            categories: [],
            sku: $('.sku').text()
        };
        
        // Extract categories
        $('.posted_in a').each((i, el) => {
            data.categories.push($(el).text().trim());
        });
        
        return data;
    }

    /**
     * Generic scraping (works for most platforms)
     */
    async scrapeGeneric($, url) {
        const data = {
            title: this.cleanText($('h1').first().text() || $('title').text()),
            description: this.cleanText($('meta[name="description"]').attr('content') ||
                         $('.description').text() ||
                         $('[data-description]').text()),
            price: this.extractPrice($),
            brand: $('meta[property="og:brand"]').attr('content') ||
                   $('.brand').text() ||
                   $('[data-brand]').text(),
            siteName: $('meta[property="og:site_name"]').attr('content')
        };
        
        return data;
    }

    /**
     * Extract all product images
     */
    extractImages($, platform) {
        const images = [];
        
        if (platform === 'shopify') {
            // Shopify image selectors
            $('.product-image img, [data-product-image] img, .slick-active img').each((i, el) => {
                const src = $(el).attr('data-src') || $(el).attr('src');
                if (src && !images.includes(src)) {
                    images.push(this.cleanImageURL(src));
                }
            });
        } else {
            // Generic image selectors
            $('meta[property="og:image"]').each((i, el) => {
                images.push($(el).attr('content'));
            });
            
            $('.product-image img, .gallery-image img, [data-image] img').each((i, el) => {
                const src = $(el).attr('data-src') || $(el).attr('src');
                if (src && !images.includes(src)) {
                    images.push(this.cleanImageURL(src));
                }
            });
        }
        
        return images.slice(0, 10); // Max 10 images
    }

    /**
     * Extract price from page
     */
    extractPrice($) {
        const priceSelectors = [
            '.price:not(.compare-price) .money',
            '.price-current',
            '.product-price',
            '[data-product-price]',
            '.woocommerce-Price-amount',
            '.sale-price',
            '.current-price'
        ];
        
        for (const selector of priceSelectors) {
            const priceText = $(selector).first().text().trim();
            if (priceText) {
                return this.cleanPrice(priceText);
            }
        }
        
        return null;
    }

    /**
     * Clean extracted text
     */
    cleanText(text) {
        return text ? text.replace(/\s+/g, ' ').trim() : '';
    }

    /**
     * Clean price string
     */
    cleanPrice(price) {
        return price.replace(/[^\d.,]/g, '').trim();
    }

    /**
     * Clean image URL
     */
    cleanImageURL(url) {
        // Remove Shopify resize parameters
        return url.replace(/_\d+x\d*\./g, '.').replace(/_large\./g, '.').replace(/_medium\./g, '.');
    }
}

// Export for use
module.exports = EcommerceScraper;

// Test if run directly
if (require.main === module) {
    const scraper = new EcommerceScraper();
    
    // Test URL
    const testURL = process.argv[2] || 'https://example.com';
    
    scraper.scrapeURL(testURL).then(result => {
        console.log('\n📊 Scraping Result:');
        console.log(JSON.stringify(result, null, 2));
    });
}
