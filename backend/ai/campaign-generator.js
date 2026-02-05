/**
 * Blaze Campaign Generator - AI Campaign Generator
 * Generates campaigns using trained frameworks
 */

const fs = require('fs');
const path = require('path');

class CampaignGenerator {
    constructor() {
        this.trainingData = this.loadTrainingData();
    }

    /**
     * Load all training data (frameworks, swipe files)
     */
    loadTrainingData() {
        const dataPath = path.join(__dirname, '../../training-data');
        
        return {
            frameworks: this.loadFrameworks(),
            swipeFiles: this.loadSwipeFiles(),
            subjectLines: this.loadSubjectLines(),
            hooks: this.loadHooks(),
            ctas: this.loadCTAs()
        };
    }

    loadFrameworks() {
        // Frameworks from 7 experts
        return {
            pas: {
                name: 'PAS (Problem-Agitate-Solution)',
                structure: [
                    'Problem: Identify the pain point',
                    'Agitate: Amplify the pain/consequences',
                    'Solution: Present your product as the fix'
                ]
            },
            aida: {
                name: 'AIDA (Attention-Interest-Desire-Action)',
                structure: [
                    'Attention: Stop the scroll with hook',
                    'Interest: Build curiosity with benefits',
                    'Desire: Create want with social proof',
                    'Action: Clear CTA with urgency'
                ]
            },
            soapOpera: {
                name: 'Soap Opera Sequence (Brunson)',
                emails: [
                    'Email 1: Set the Stage (backstory)',
                    'Email 2: High Drama (conflict)',
                    'Email 3: Epiphany (the shift)',
                    'Email 4: Hidden Benefits (deeper value)',
                    'Email 5: Urgency CTA (deadline)'
                ]
            }
        };
    }

    loadSwipeFiles() {
        return {
            ecommerce: [
                { type: 'product', angle: 'transformation' },
                { type: 'product', angle: 'social proof' },
                { type: 'product', angle: 'scarcity' }
            ],
            leadGen: [
                { type: 'lead_magnet', angle: 'education' },
                { type: 'lead_magnet', angle: 'toolkit' },
                { type: 'lead_magnet', angle: 'blueprint' }
            ]
        };
    }

    loadSubjectLines() {
        return {
            curiosity: [
                "This [product] changed everything for me...",
                "The #1 mistake [audience] make with [topic]",
                "I was [embarrassing situation] until I discovered this",
                "Stop doing [common mistake] (do this instead)",
                "The [industry] doesn't want you to know this"
            ],
            urgency: [
                "⏰ Only [number] left at this price",
                "Sale ends tonight at midnight",
                "Last chance: [offer] expires in [time]",
                "⚠️ Only 12 units remaining"
            ],
            socialProof: [
                "How [number] people [achieved result] in [timeframe]",
                "Why [expert] recommends [product]",
                "⭐⭐⭐⭐⭐ from [number] happy customers",
                "[Number] [audience] can't be wrong"
            ],
            benefit: [
                "How to [benefit] without [pain point]",
                "The [timeframe] solution for [problem]",
                "Get [benefit] (guaranteed)",
                "Want [desirable outcome]? Read this"
            ]
        };
    }

    loadHooks() {
        return {
            question: [
                "Still struggling with [problem]?",
                "What if you could [benefit] without [pain]?",
                "Tired of [common frustration]?"
            ],
            statement: [
                "Stop doing [common mistake]",
                "The [industry] doesn't want you to know this",
                "I was [embarrassing situation] until..."
            ],
            numbers: [
                "How I [achieved result] in [timeframe]",
                "The [number]-step system for [outcome]",
                "Why [percentage]% of [audience] fail"
            ]
        };
    }

    loadCTAs() {
        return {
            direct: ['Shop Now', 'Get Yours', 'Claim Offer', 'Buy Now'],
            benefit: ['Get Clear Skin', 'Start Saving', 'Boost Sales', 'Grow Business'],
            urgency: ['Order Before Midnight', 'Claim Your Spot', 'Get It Now'],
            lowCommitment: ['Learn More', 'See Options', 'Get Free Guide']
        };
    }

    /**
     * Generate complete campaign from product data
     */
    generateCampaign(productData, options = {}) {
        const { urlType = 'product', targetMonth = '', numVersions = 3 } = options;
        
        console.log(`🎯 Generating campaign for: ${productData.title}`);
        
        return {
            email: this.generateEmailCampaign(productData, numVersions),
            facebook: this.generateFacebookAds(productData, numVersions),
            google: this.generateGoogleAds(productData, numVersions),
            website: this.generateWebsiteCopy(productData),
            metadata: {
                generatedAt: new Date().toISOString(),
                urlType,
                targetMonth,
                productName: productData.title
            }
        };
    }

    /**
     * Generate email campaign (multiple versions)
     */
    generateEmailCampaign(productData, numVersions) {
        const versions = [];
        const angles = ['urgency', 'socialProof', 'curiosity', 'benefit'];
        
        for (let i = 0; i < numVersions; i++) {
            const angle = angles[i % angles.length];
            
            versions.push({
                version: String.fromCharCode(65 + i), // A, B, C...
                angle,
                subject: this.generateSubjectLine(productData, angle),
                preview: this.generatePreviewText(productData),
                body: this.generateEmailBody(productData, angle),
                cta: this.selectCTA(angle),
                sendTime: this.calculateSendTime(i)
            });
        }
        
        return versions;
    }

    /**
     * Generate subject line based on angle
     */
    generateSubjectLine(productData, angle) {
        const templates = this.trainingData.subjectLines[angle] || this.trainingData.subjectLines.curiosity;
        
        let subject = templates[Math.floor(Math.random() * templates.length)];
        
        // Replace placeholders
        subject = subject
            .replace(/\[product\]/gi, productData.title || 'this')
            .replace(/\[audience\]/gi, 'customers')
            .replace(/\[topic\]/gi, productData.category || 'this')
            .replace(/\[number\]/gi, Math.floor(Math.random() * 900 + 100).toString());
            
        return subject;
    }

    /**
     * Generate preview text
     */
    generatePreviewText(productData) {
        const previews = [
            `Discover why ${productData.title} is trending...`,
            `Limited time offer inside...`,
            `See what makes this different...`,
            `${productData.price ? 'On sale now: ' + productData.price : 'Shop the collection'}...`
        ];
        
        return previews[Math.floor(Math.random() * previews.length)];
    }

    /**
     * Generate email body using PAS framework
     */
    generateEmailBody(productData, angle) {
        const framework = this.trainingData.frameworks.pas;
        
        return {
            structure: framework.structure,
            problem: `Are you tired of [specific problem related to ${productData.category}]?`,
            agitate: `Every day you struggle with this, you're losing [time/money/opportunity].`,
            solution: `${productData.title} helps you [key benefit] without [common pain point].`,
            benefits: [
                `✓ ${productData.description?.substring(0, 50) || 'Premium quality'}`,
                `✓ ${productData.price ? 'Affordable at ' + productData.price : 'Great value'}`,
                `✓ ${productData.vendor ? 'Trusted by ' + productData.vendor : 'Customer favorite'}`
            ],
            socialProof: `"This changed everything for me" - Happy Customer`,
            urgency: `Only available for a limited time.`
        };
    }

    /**
     * Generate Facebook ads
     */
    generateFacebookAds(productData, numVersions) {
        const funnelStages = ['TOFU', 'MOFU', 'BOFU'];
        const versions = [];
        
        for (let i = 0; i < numVersions; i++) {
            const stage = funnelStages[i % funnelStages.length];
            
            versions.push({
                version: String.fromCharCode(65 + i),
                stage,
                primaryText: this.generateFBPrimaryText(productData, stage),
                headline: this.generateFBHeadline(productData),
                description: this.generateFBDescription(productData),
                cta: this.selectCTA(stage === 'BOFU' ? 'urgency' : 'lowCommitment'),
                targeting: this.generateFBTargeting(productData, stage),
                creativeSuggestion: this.generateCreativeSuggestion(productData, stage)
            });
        }
        
        return versions;
    }

    /**
     * Generate Facebook primary text
     */
    generateFBPrimaryText(productData, stage) {
        const hooks = this.trainingData.hooks.question;
        const hook = hooks[Math.floor(Math.random() * hooks.length)]
            .replace(/\[problem\]/gi, `finding the right ${productData.category || 'product'}`);
        
        let body = `${hook}\n\n`;
        
        if (stage === 'TOFU') {
            body += `We get it. Finding [solution] isn't easy.\n\n`;
            body += `${productData.title} was designed to solve exactly this.\n\n`;
        } else if (stage === 'MOFU') {
            body += `Here's why ${productData.title} is different:\n`;
            body += `✓ ${productData.description?.substring(0, 60) || 'Premium quality'}\n`;
            body += `✓ ${productData.price ? 'Fair pricing' : 'Great value'}\n`;
            body += `✓ Loved by 1,000+ customers\n\n`;
        } else {
            body += `⚡ FLASH SALE: Limited time offer\n\n`;
            body += `Get ${productData.title} before it's gone.\n`;
            body += `${productData.price ? 'Only ' + productData.price : 'Shop now'}\n\n`;
        }
        
        body += `👇 Shop Now`;
        
        return body;
    }

    /**
     * Generate Facebook headline
     */
    generateFBHeadline(productData) {
        const headlines = [
            `${productData.title} | ${productData.price || 'Shop Now'}`,
            `Transform Your [Category] With ${productData.title}`,
            `${productData.title}: Customer Favorite ⭐⭐⭐⭐⭐`,
            `Limited Time: ${productData.title}`
        ];
        
        return headlines[Math.floor(Math.random() * headlines.length)]
            .replace(/\[category\]/gi, productData.category || 'Life');
    }

    /**
     * Generate Facebook description
     */
    generateFBDescription(productData) {
        return productData.description?.substring(0, 90) + '...' || 
               `Shop ${productData.title} today. Free shipping available.`;
    }

    /**
     * Generate Facebook targeting suggestions
     */
    generateFBTargeting(productData, stage) {
        const targeting = {
            TOFU: {
                objective: 'Awareness',
                audiences: ['Broad interest', 'Lookalike 1%', 'Interest targeting'],
                placement: ['Feed', 'Stories']
            },
            MOFU: {
                objective: 'Traffic',
                audiences: ['Video viewers', 'Engagers', 'Website visitors'],
                placement: ['Feed', 'Marketplace']
            },
            BOFU: {
                objective: 'Conversions',
                audiences: ['Add to cart', 'Initiate checkout', 'Past customers'],
                placement: ['Feed', 'Instagram']
            }
        };
        
        return targeting[stage];
    }

    /**
     * Generate Google ads
     */
    generateGoogleAds(productData, numVersions) {
        const versions = [];
        
        for (let i = 0; i < numVersions; i++) {
            versions.push({
                version: String.fromCharCode(65 + i),
                headlines: this.generateGoogleHeadlines(productData),
                descriptions: this.generateGoogleDescriptions(productData),
                keywords: this.generateKeywords(productData),
                extensions: this.generateExtensions(productData)
            });
        }
        
        return versions;
    }

    /**
     * Generate Google headlines (15x30 chars, 5x90 chars)
     */
    generateGoogleHeadlines(productData) {
        const short = [ // 30 chars max
            `${productData.title}`,
            `${productData.price || 'Shop Now'}`,
            'Free Shipping',
            'Customer Favorite',
            'Limited Time'
        ].map(h => h.substring(0, 30));
        
        const long = [ // 90 chars max
            `${productData.title} | ${productData.price || 'Shop Today'}`,
            `Shop ${productData.title} - ${productData.description?.substring(0, 40) || 'Quality Products'}`,
            `${productData.title} - Free Delivery on Orders $50+`
        ].map(h => h.substring(0, 90));
        
        return { short, long };
    }

    /**
     * Generate Google descriptions
     */
    generateGoogleDescriptions(productData) {
        return [
            `Shop ${productData.title}. ${productData.description?.substring(0, 50) || 'Premium quality products'}. Order now!`,
            `${productData.title} at ${productData.price || 'great prices'}. Fast shipping. 30-day returns.`,
            `Discover ${productData.title}. ${productData.vendor ? 'By ' + productData.vendor : 'Top rated'}. Buy today!`
        ].map(d => d.substring(0, 90));
    }

    /**
     * Generate keywords
     */
    generateKeywords(productData) {
        const keywords = [
            `buy ${productData.title}`,
            `${productData.title} online`,
            `${productData.category || 'product'} deals`,
            `${productData.vendor || 'brand'} ${productData.title}`,
            `best ${productData.category || 'product'}`
        ];
        
        return keywords;
    }

    /**
     * Generate ad extensions
     */
    generateExtensions(productData) {
        return {
            sitelinks: [
                { text: 'Shop Collection', url: '#' },
                { text: 'Sale Items', url: '#' },
                { text: 'New Arrivals', url: '#' }
            ],
            callouts: ['Free Shipping', '30-Day Returns', 'Secure Checkout', 'Customer Support'],
            structuredSnippets: [
                { type: 'Types', values: [productData.category, productData.type, 'Accessories'].filter(Boolean) }
            ]
        };
    }

    /**
     * Generate website copy
     */
    generateWebsiteCopy(productData) {
        return {
            hero: {
                headline: `${productData.title}: ${this.generateBenefitHeadline()}`,
                subheadline: productData.description?.substring(0, 100) || 'Premium quality. Exceptional value.',
                cta: 'Shop Now'
            },
            productDescription: this.enhanceProductDescription(productData),
            announcementBar: `⚡ FLASH SALE: ${productData.title} ${productData.price ? 'only ' + productData.price : 'on sale'} - Limited time!`,
            trustBadges: ['Free Shipping', '30-Day Returns', 'Secure Payment', '24/7 Support']
        };
    }

    /**
     * Generate benefit-focused headline
     */
    generateBenefitHeadline() {
        const benefits = [
            'The Upgrade You Deserve',
            'Transform Your [Category]',
            'Loved by 10,000+ Customers',
            'Premium Quality Guaranteed'
        ];
        
        return benefits[Math.floor(Math.random() * benefits.length)];
    }

    /**
     * Enhance product description
     */
    enhanceProductDescription(productData) {
        return {
            current: productData.description,
            suggested: `${productData.title} is designed for [target audience] who want [key benefit].\n\n` +
                      `✓ ${productData.description?.substring(0, 80) || 'Premium quality construction'}\n` +
                      `✓ ${productData.price ? 'Exceptional value at ' + productData.price : 'Affordable luxury'}\n` +
                      `✓ ${productData.vendor ? 'Trusted ' + productData.vendor + ' quality' : 'Customer favorite'}\n\n` +
                      `Order now and experience the difference.`,
            features: [
                'Premium materials',
                'Expert craftsmanship',
                'Satisfaction guaranteed',
                'Fast shipping'
            ]
        };
    }

    /**
     * Generate creative suggestion for images
     */
    generateCreativeSuggestion(productData, stage) {
        const suggestions = {
            TOFU: [
                `Lifestyle shot: Model using ${productData.title} naturally`,
                `Flat lay: ${productData.title} with complementary items`,
                `Video: 15-second unboxing/reveal`
            ],
            MOFU: [
                `Product detail: Close-up showing quality`,
                `Comparison: Before/after or vs competitor`,
                `UGC style: Customer holding product`
            ],
            BOFU: [
                `Urgency graphic: "Sale ends soon" overlay`,
                `Social proof: "Only X left" with product`,
                `Offer highlight: Price/discount prominent`
            ]
        };
        
        return suggestions[stage];
    }

    /**
     * Select CTA based on angle/stage
     */
    selectCTA(type) {
        const ctas = this.trainingData.ctas[type] || this.trainingData.ctas.direct;
        return ctas[Math.floor(Math.random() * ctas.length)];
    }

    /**
     * Calculate send time for email sequence
     */
    calculateSendTime(index) {
        const days = ['Day 0 (immediately)', 'Day 1', 'Day 3', 'Day 7', 'Day 14'];
        return days[index] || `Day ${index * 2}`;
    }
}

// Export
module.exports = CampaignGenerator;

// Test
if (require.main === module) {
    const generator = new CampaignGenerator();
    
    const testData = {
        title: 'Heart Pendant Necklace',
        description: 'Beautiful 18k gold heart pendant necklace, perfect for Valentine\'s Day',
        price: '$89',
        category: 'Jewelry',
        vendor: 'Luxury Jewels'
    };
    
    const campaign = generator.generateCampaign(testData, { numVersions: 3 });
    console.log('\n🎯 Generated Campaign:');
    console.log(JSON.stringify(campaign, null, 2));
}
