const axios = require('axios');
const crypto = require('crypto');

class ZoomService {
  constructor() {
    this.clientId = process.env.ZOOM_CLIENT_ID;
    this.clientSecret = process.env.ZOOM_CLIENT_SECRET;
    this.accountId = process.env.ZOOM_ACCOUNT_ID;
    this.cachedToken = null;
    this.tokenExpiry = null;
  }

  /**
   * Get Zoom OAuth Access Token using Server-to-Server flow
   * Correct implementation with proper URLSearchParams
   */
  async getAccessToken() {
    try {
      // Return cached token if still valid (with 5 min buffer)
      if (this.cachedToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        console.log('✅ Using cached Zoom token');
        return this.cachedToken;
      }

      // Verify credentials
      if (!this.clientId || !this.clientSecret || !this.accountId) {
        throw new Error(
          'Missing Zoom credentials. Set ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET, and ZOOM_ACCOUNT_ID in .env'
        );
      }

      console.log('🔄 Requesting Zoom Server-to-Server OAuth token...');

      // Step 1: Create Base64 encoded Basic Auth header
      const credentials = `${this.clientId}:${this.clientSecret}`;
      const base64Credentials = Buffer.from(credentials).toString('base64');

      // Step 2: Create form data - IMPORTANT: grant_type goes in BODY, not URL
      const params = new URLSearchParams();
      params.append('grant_type', 'account_credentials');
      params.append('account_id', this.accountId);

      // Step 3: Request token from Zoom
      const response = await axios.post(
        'https://zoom.us/oauth/token',  // ✅ Clean URL - no query params
        params,  // ✅ Parameters in BODY as URLSearchParams
        {
          headers: {
            'Authorization': `Basic ${base64Credentials}`,  // ✅ Basic Auth
            'Content-Type': 'application/x-www-form-urlencoded'  // ✅ Correct content type
          }
        }
      );

      // Step 4: Cache the token
      this.cachedToken = response.data.access_token;
      // Set expiry 5 minutes before actual expiry
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 300000;

      console.log('✅ Zoom token obtained successfully');
      console.log(`   Expires in: ${response.data.expires_in} seconds`);
      console.log(`   Token type: ${response.data.token_type}`);

      return this.cachedToken;

    } catch (error) {
      this.logErrorDetails('Token Generation', error);
      throw this.createDetailedError('Failed to get Zoom access token', error);
    }
  }

  /**
   * Create a Zoom Meeting
   */
  async createMeeting(meetingData) {
    try {
      const token = await this.getAccessToken();

      // Validate date format
      let startTime = meetingData.startTime;
      if (typeof startTime === 'string') {
        const date = new Date(startTime);
        if (isNaN(date.getTime())) {
          throw new Error(
            `Invalid start_time format: "${startTime}". Use ISO 8601: "2026-03-20T14:30:00Z"`
          );
        }
        startTime = date.toISOString();
      }

      console.log('📅 Creating Zoom meeting...');
      console.log(`   Topic: ${meetingData.topic}`);
      console.log(`   Start: ${startTime}`);
      console.log(`   Duration: ${meetingData.duration || 60} minutes`);

      const meetingPayload = {
        topic: meetingData.topic,
        type: 2,  // 2 = Scheduled meeting
        start_time: startTime,  // ISO 8601 format
        duration: meetingData.duration || 60,
        timezone: 'UTC',
        description: meetingData.description || '',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          auto_recording: 'cloud',
          waiting_room: false,
          mute_upon_entry: false,
          approval_type: 0
        }
      };

      const response = await axios.post(
        'https://api.zoom.us/v2/users/me/meetings',
        meetingPayload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,  // ✅ Bearer token
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`✅ Zoom meeting created successfully!`);
      console.log(`   Meeting ID: ${response.data.id}`);
      console.log(`   Join URL: ${response.data.join_url}`);

      return {
        success: true,
        meetingId: response.data.id,
        joinUrl: response.data.join_url,
        startUrl: response.data.start_url,
        topic: response.data.topic,
        startTime: response.data.start_time,
        pstnUrl: response.data.pstn_url || null
      };

    } catch (error) {
      this.logErrorDetails('Meeting Creation', error);
      throw this.createDetailedError('Failed to create Zoom meeting', error);
    }
  }

  /**
   * Generate JWT token for Zoom SDK (Client-side meeting join)
   */
  generateSDKJWT(meetingNumber, role) {
    try {
      const payload = {
        appKey: this.clientId,
        sdkKey: this.clientId,
        mn: meetingNumber,
        role: role,  // 0 = attendee, 1 = host
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600  // 1 hour
      };

      return this.jwtSign(payload);
    } catch (error) {
      throw new Error(`Failed to generate SDK JWT: ${error.message}`);
    }
  }

  /**
   * JWT signing helper
   */
  jwtSign(payload) {
    const header = {
      typ: 'JWT',
      alg: 'HS256'
    };

    const base64UrlEncode = (str) => {
      return Buffer.from(str)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
    };

    const encodedHeader = base64UrlEncode(JSON.stringify(header));
    const encodedPayload = base64UrlEncode(JSON.stringify(payload));

    const signature = crypto
      .createHmac('sha256', this.clientSecret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    return `${encodedHeader}.${encodedPayload}.${signature}`;
  }

  /**
   * Get Meeting Details
   */
  async getMeetingDetails(meetingId) {
    try {
      const token = await this.getAccessToken();

      const response = await axios.get(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      return response.data;
    } catch (error) {
      throw this.createDetailedError('Failed to get meeting details', error);
    }
  }

  /**
   * Update Meeting
   */
  async updateMeeting(meetingId, updateData) {
    try {
      const token = await this.getAccessToken();

      await axios.patch(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        updateData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return { success: true };
    } catch (error) {
      throw this.createDetailedError('Failed to update meeting', error);
    }
  }

  /**
   * Delete Meeting
   */
  async deleteMeeting(meetingId) {
    try {
      const token = await this.getAccessToken();

      await axios.delete(
        `https://api.zoom.us/v2/meetings/${meetingId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      console.log(`✅ Zoom meeting ${meetingId} deleted`);
      return { success: true };
    } catch (error) {
      throw this.createDetailedError('Failed to delete meeting', error);
    }
  }

  /**
   * Helper: Log error details for debugging
   */
  logErrorDetails(context, error) {
    console.error(`\n❌ ${context} Error:`);
    console.error('  Status:', error.response?.status);
    console.error('  Error Code:', error.response?.data?.error);
    console.error('  Description:', error.response?.data?.error_description);
    console.error('  Message:', error.message);

    if (error.response?.data?.details) {
      console.error('  Details:', error.response.data.details);
    }
    console.error('');
  }

  /**
   * Helper: Create detailed error message
   */
  createDetailedError(context, error) {
    const errorDesc = error.response?.data?.error_description || error.message;
    const errorCode = error.response?.data?.error;

    let message = `${context}: ${errorDesc}`;

    // Add helpful hints for common errors
    if (errorCode === 'unsupported_grant_type') {
      message += '\n\n💡 Hint: Your app might not be "Server-to-Server OAuth" or Account Credentials are not enabled.';
      message += '\nVerify in Zoom Marketplace that:';
      message += '\n  1. App type is "Server-to-Server OAuth"';
      message += '\n  2. Account ID is visible in Credentials';
      message += '\n  3. Client Secret is generated';
    } else if (errorCode === 'invalid_grant') {
      message += '\n\n💡 Hint: Check that ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, and ZOOM_CLIENT_SECRET are correct.';
    } else if (errorCode === 'invalid_client') {
      message += '\n\n💡 Hint: Client ID or Secret is invalid or expired. Regenerate them in Zoom Marketplace.';
    }

    return new Error(message);
  }
}

module.exports = new ZoomService();
