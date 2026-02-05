/**
 * Blaze Campaign Generator - Nano Banana Integration
 * AI Image generation with user API keys
 */

const axios = require('axios');

class NanoBananaIntegration {
    constructor() {
        // Users bring their own API keys
        this.userKeys = new Map();
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta';
    }

    /**
     * Add user API key
     */
    addUserKey(userId, apiKey) {
        this.userKeys.set(userId, apiKey);
        console.log(`✅ API key added for user: ${userId}`);
        return true;
    }

    /**
     * Generate image from prompt
     */
    async generateImage(userId, prompt, options = {}) {
        try {
            const apiKey = this.userKeys.get(userId);
            if (!apiKey) {
                return {
                    success: false,
                    error: 'No API key found. Please add your Gemini API key in settings.'
                };
            }

            const { width = 1024, height = 1024, numImages = 1 } = options;

            const response = await axios.post(
                `${this.baseURL}/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
                {
                    instances: [{
                        prompt: prompt,
                        aspectRatio: this.getAspectRatio(width, height)
                    }],
                    parameters: {
                        sampleCount: numImages,
                        safetyFilterLevel: 'block_few',
                        personGeneration: 'allow_adult'
                    }
                },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    timeout: 60000 // 60 seconds
                }
            );

            // Process response
            const images = response.data.predictions?.map((pred, index) => ({
                index: index + 1,
                base64: pred.bytesBase64Encoded,
                mimeType: 'image/png',
                prompt: prompt
            })) || [];

            return {
                success: true,
                images: images,
                prompt: prompt
            };

        } catch (error) {
            console.error('❌ Image generation failed:', error);
            return {
                success: false,
                error: error.response?.data?.error?.message || error.message
            };
        }
    }

    /**
     * Get aspect ratio for API
     */
    getAspectRatio(width, height) {
        const ratio = width / height;
        if (ratio === 1) return '1:1';
        if (ratio === 0.75) return '3:4';
        if (ratio === 1.33) return '4:3';
        if (ratio === 0.56) return '9:16';
        if (ratio === 1.78) return '16:9';
        return '1:1'; // Default
    }

    /**
     * Generate prompt for ad creative
     */
    generateAdPrompt(productData, style, platform) {
        const basePrompt = this.buildBasePrompt(productData);
        const styleModifiers = this.getStyleModifiers(style);
        const platformSpecs = this.getPlatformSpecs(platform);

        return `${basePrompt}, ${styleModifiers}, ${platformSpecs}, professional product photography, high quality, detailed, photorealistic`;
    }

    /**
     * Build base prompt from product data
     */
    buildBasePrompt(productData) {
        let prompt = `Product photography of ${productData.title}`;
        
        if (productData.description) {
            // Extract key descriptors
            const keywords = this.extractKeywords(productData.description);
            if (keywords.length > 0) {
                prompt += `, ${keywords.join(', ')}`;
            }
        }

        if (productData.category) {
            prompt += `, ${productData.category}`;
        }

        return prompt;
    }

    /**
     * Extract keywords from description
     */
    extractKeywords(description) {
        // Common product descriptors
        const descriptors = [
            'premium', 'luxury', 'elegant', 'modern', 'minimalist',
            'vibrant', 'sleek', 'artisan', 'handcrafted', 'organic'
        ];
        
        const found = descriptors.filter(d => 
            description.toLowerCase().includes(d)
        );
        
        return found.slice(0, 3); // Max 3 descriptors
    }

    /**
     * Get style modifiers
     */
    getStyleModifiers(style) {
        const modifiers = {
            'lifestyle': 'lifestyle setting, natural lighting, person using product authentically, warm atmosphere',
            'studio': 'clean white background, professional studio lighting, minimal shadows, product-focused',
            'flatlay': 'flat lay composition, top-down view, styled with complementary items, Instagram aesthetic',
            'dramatic': 'dramatic lighting, dark background, spotlight effect, luxury feel, high contrast',
            'minimal': 'minimalist composition, negative space, soft lighting, Scandinavian aesthetic',
            'luxury': 'luxury setting, marble surface, gold accents, premium feel, elegant styling',
            'outdoor': 'outdoor natural setting, golden hour lighting, lifestyle context, authentic moment'
        };

        return modifiers[style] || modifiers['studio'];
    }

    /**
     * Get platform specifications
     */
    getPlatformSpecs(platform) {
        const specs = {
            'facebook-feed': 'optimized for Facebook feed, square format, eye-catching',
            'facebook-story': 'vertical 9:16 format, story style, mobile-first',
            'instagram-feed': 'Instagram aesthetic, square or 4:5, lifestyle focused',
            'instagram-story': 'vertical 9:16, story format, swipe up CTA space',
            'google-display': 'banner ad style, web-optimized, clear focal point',
            'email': 'email header style, wide format, newsletter optimized'
        };

        return specs[platform] || specs['facebook-feed'];
    }

    /**
     * Generate multiple ad creatives
     */
    async generateAdCreatives(userId, productData, options = {}) {
        const { styles = ['lifestyle', 'studio', 'dramatic'], platform = 'facebook-feed' } = options;
        
        const results = [];

        for (const style of styles) {
            const prompt = this.generateAdPrompt(productData, style, platform);
            
            const result = await this.generateImage(userId, prompt, {
                width: 1024,
                height: 1024,
                numImages: 1
            });

            if (result.success) {
                results.push({
                    style,
                    prompt,
                    images: result.images
                });
            }
        }

        return {
            success: results.length > 0,
            creatives: results,
            failed: styles.length - results.length
        };
    }

    /**
     * Validate API key
     */
    async validateKey(apiKey) {
        try {
            const response = await axios.get(
                `${this.baseURL}/models?key=${apiKey}`,
                { timeout: 10000 }
            );

            return {
                success: true,
                valid: true,
                models: response.data.models?.length || 0
            };

        } catch (error) {
            return {
                success: false,
                valid: false,
                error: error.response?.data?.error?.message || 'Invalid API key'
            };
        }
    }

    /**
     * Get prompt suggestions based on product type
     */
    getPromptSuggestions(productType) {
        const suggestions = {
            'jewelry': [
                'Elegant {product} on marble surface with soft natural lighting',
                'Lifestyle shot of woman wearing {product}, romantic atmosphere',
                'Flat lay of {product} with roses and gift box, Valentine theme'
            ],
            'clothing': [
                'Fashion model wearing {product}, urban street style',
                'Flat lay of {product} with accessories, Instagram aesthetic',
                'Lifestyle shot of person wearing {product}, natural pose'
            ],
            'beauty': [
                'Premium {product} on bathroom counter with soft lighting',
                'Lifestyle shot of person applying {product}, fresh face',
                'Flat lay of {product} with skincare routine items'
            ],
            'home': [
                'Elegant {product} in modern living room setting',
                'Lifestyle shot of {product} in use, cozy atmosphere',
                'Minimalist composition of {product} on clean surface'
            ],
            'tech': [
                'Sleek {product} on modern desk with dramatic lighting',
                'Lifestyle shot of person using {product}, productivity scene',
                'Product shot of {product} with tech accessories'
            ]
        };

        return suggestions[productType] || suggestions['jewelry'];
    }
}

// Export
module.exports = NanoBananaIntegration;
