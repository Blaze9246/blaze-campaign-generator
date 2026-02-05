/**
 * Blaze Campaign Generator - Omnisend Integration
 * Multi-brand email campaign publishing
 */

const axios = require('axios');

class OmnisendIntegration {
    constructor() {
        this.baseURL = 'https://api.omnisend.com/v3';
        this.brands = new Map(); // Store API keys per brand
    }

    /**
     * Add brand with API key
     */
    addBrand(brandId, apiKey, brandName) {
        this.brands.set(brandId, {
            apiKey,
            brandName,
            baseURL: this.baseURL
        });
        console.log(`✅ Brand added: ${brandName}`);
        return true;
    }

    /**
     * Get headers for API requests
     */
    getHeaders(brandId) {
        const brand = this.brands.get(brandId);
        if (!brand) {
            throw new Error(`Brand ${brandId} not found. Please add brand first.`);
        }
        
        return {
            'X-API-KEY': brand.apiKey,
            'Content-Type': 'application/json'
        };
    }

    /**
     * Test API connection
     */
    async testConnection(brandId) {
        try {
            const response = await axios.get(
                `${this.baseURL}/account`,
                { headers: this.getHeaders(brandId) }
            );
            
            return {
                success: true,
                account: response.data
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Create email campaign (DRAFT mode)
     */
    async createCampaign(brandId, campaignData) {
        try {
            const payload = {
                name: campaignData.name,
                subject: campaignData.subject,
                preheader: campaignData.preheader || '',
                status: 'Draft', // Always create as draft
                recipients: {
                    segments: campaignData.segments || ['all']
                },
                content: {
                    html: campaignData.htmlContent,
                    text: campaignData.textContent
                },
                from: {
                    name: campaignData.fromName,
                    email: campaignData.fromEmail
                }
            };

            const response = await axios.post(
                `${this.baseURL}/campaigns`,
                payload,
                { headers: this.getHeaders(brandId) }
            );

            return {
                success: true,
                campaignId: response.data.campaignID,
                status: 'Draft',
                url: `https://app.omnisend.com/campaigns/${response.data.campaignID}`,
                message: 'Campaign created as DRAFT in Omnisend'
            };

        } catch (error) {
            console.error('❌ Omnisend campaign creation failed:', error);
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Publish campaign (make it active)
     * WARNING: Only call this after user approves
     */
    async publishCampaign(brandId, campaignId) {
        try {
            const response = await axios.patch(
                `${this.baseURL}/campaigns/${campaignId}`,
                { status: 'Sending' },
                { headers: this.getHeaders(brandId) }
            );

            return {
                success: true,
                campaignId,
                status: 'Sending',
                message: 'Campaign is now sending'
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Add contact to Omnisend
     */
    async addContact(brandId, contactData) {
        try {
            const payload = {
                email: contactData.email,
                firstName: contactData.firstName || '',
                lastName: contactData.lastName || '',
                status: 'subscribed',
                tags: contactData.tags || [],
                customProperties: contactData.customProperties || {}
            };

            const response = await axios.post(
                `${this.baseURL}/contacts`,
                payload,
                { headers: this.getHeaders(brandId) }
            );

            return {
                success: true,
                contactId: response.data.contactID,
                email: contactData.email
            };

        } catch (error) {
            // Contact might already exist
            if (error.response?.status === 409) {
                return {
                    success: true,
                    message: 'Contact already exists',
                    email: contactData.email
                };
            }
            
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Batch add contacts
     */
    async batchAddContacts(brandId, contacts) {
        const results = {
            successful: [],
            failed: []
        };

        for (const contact of contacts) {
            const result = await this.addContact(brandId, contact);
            if (result.success) {
                results.successful.push(contact.email);
            } else {
                results.failed.push({ email: contact.email, error: result.error });
            }
        }

        return results;
    }

    /**
     * Get campaign statistics
     */
    async getCampaignStats(brandId, campaignId) {
        try {
            const response = await axios.get(
                `${this.baseURL}/campaigns/${campaignId}/reports`,
                { headers: this.getHeaders(brandId) }
            );

            return {
                success: true,
                stats: response.data
            };

        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    /**
     * Convert Blaze campaign to Omnisend format
     */
    convertToOmnisendFormat(blazeCampaign) {
        const htmlContent = this.generateHTML(blazeCampaign);
        const textContent = this.generatePlainText(blazeCampaign);

        return {
            name: `${blazeCampaign.productName} - ${blazeCampaign.angle} Campaign`,
            subject: blazeCampaign.subject,
            preheader: blazeCampaign.preview,
            htmlContent,
            textContent,
            fromName: blazeCampaign.fromName || 'Blaze Ignite',
            fromEmail: blazeCampaign.fromEmail || 'hello@blazeignite.com',
            segments: blazeCampaign.segments || ['all']
        };
    }

    /**
     * Generate HTML email from Blaze campaign
     */
    generateHTML(campaign) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${campaign.subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4;">
        <tr>
            <td align="center" style="padding: 20px 0;">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; max-width: 600px;">
                    <tr>
                        <td style="padding: 40px 30px;">
                            <h1 style="color: #333333; font-size: 28px; margin: 0 0 20px 0;">${campaign.headline || campaign.subject}</h1>
                            
                            ${campaign.body ? `
                            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                ${campaign.body.replace(/\n/g, '<br>')}
                            </p>
                            ` : ''}
                            
                            ${campaign.cta ? `
                            <table cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                <tr>
                                    <td style="background-color: #667eea; border-radius: 5px; text-align: center;">
                                        <a href="${campaign.ctaLink || '#'}" style="display: inline-block; padding: 15px 30px; color: #ffffff; text-decoration: none; font-weight: bold;">${campaign.cta}</a>
                                    </td>
                                </tr>
                            </table>
                            ` : ''}
                            
                            ${campaign.image ? `
                            <img src="${campaign.image}" alt="Product" style="width: 100%; max-width: 540px; height: auto; margin: 20px 0;">
                            ` : ''}
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 20px 30px; background-color: #f8f9fa; border-top: 1px solid #e9ecef;">
                            <p style="color: #999999; font-size: 12px; margin: 0; text-align: center;">
                                You're receiving this because you're subscribed to our updates.
                                <br><a href="{{unsubscribe}}" style="color: #999999;">Unsubscribe</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
        `;
    }

    /**
     * Generate plain text version
     */
    generatePlainText(campaign) {
        return `
${campaign.headline || campaign.subject}

${campaign.body || ''}

${campaign.cta ? `${campaign.cta}: ${campaign.ctaLink || 'https://yourstore.com'}` : ''}

---
You're receiving this because you're subscribed to our updates.
Unsubscribe: {{unsubscribe}}
        `.trim();
    }
}

// Export
module.exports = OmnisendIntegration;

// Test if run directly
if (require.main === module) {
    const omnisend = new OmnisendIntegration();
    
    // Example usage
    console.log('Omnisend Integration Module Loaded');
    console.log('Methods available:', Object.getOwnPropertyNames(OmnisendIntegration.prototype));
}
