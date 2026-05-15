#!/usr/bin/env node

/**
 * ZOOM SERVER-TO-SERVER OAUTH - COMPLETE WORKING EXAMPLE
 * This is the CORRECT way to generate access token and create meetings
 * 
 * Run: node zoom-working-example.js
 */

const axios = require('axios');

// Your credentials (from .env)
const ZOOM_CLIENT_ID = process.env.ZOOM_CLIENT_ID;
const ZOOM_CLIENT_SECRET = process.env.ZOOM_CLIENT_SECRET;
const ZOOM_ACCOUNT_ID = process.env.ZOOM_ACCOUNT_ID;

console.log('\n========================================');
console.log('🔐 ZOOM SERVER-TO-SERVER OAUTH TEST');
console.log('========================================\n');

/**
 * STEP 1: Generate Access Token (CORRECT FORMAT)
 */
async function getZoomAccessToken() {
  try {
    console.log('📋 STEP 1: Generating Access Token');
    console.log('─'.repeat(40));

    // ✅ CORRECT: Create Basic Auth header
    // Format: Base64 encode "client_id:client_secret"
    const basicAuth = Buffer.from(
      `${ZOOM_CLIENT_ID}:${ZOOM_CLIENT_SECRET}`
    ).toString('base64');

    console.log('✓ Basic Auth header:', `Basic ${basicAuth.substring(0, 20)}...`);

    // ✅ CORRECT: Use URLSearchParams for form data
    // Parameters go in BODY, not in URL
    const tokenData = new URLSearchParams();
    tokenData.append('grant_type', 'account_credentials');
    tokenData.append('account_id', ZOOM_ACCOUNT_ID);

    console.log('✓ Form data:');
    console.log('    grant_type: account_credentials');
    console.log('    account_id: ' + ZOOM_ACCOUNT_ID);

    // ✅ CORRECT: Make POST request
    console.log('\n📤 Sending request...');
    console.log('   URL: https://zoom.us/oauth/token');
    console.log('   Method: POST');
    console.log('   Header: Authorization: Basic [base64]');
    console.log('   Body: form-data');

    const response = await axios.post(
      'https://zoom.us/oauth/token',  // ✅ Clean URL
      tokenData,  // ✅ Data in body
      {
        headers: {
          'Authorization': `Basic ${basicAuth}`,  // ✅ Basic Auth with credentials
          'Content-Type': 'application/x-www-form-urlencoded'  // ✅ Correct content type
        }
      }
    );

    console.log('\n✅ SUCCESS! Token received');
    console.log('   Token type:', response.data.token_type);
    console.log('   Expires in:', response.data.expires_in, 'seconds');
    console.log('   Access token:', response.data.access_token.substring(0, 30) + '...\n');

    return response.data.access_token;

  } catch (error) {
    console.log('\n❌ FAILED to get token');
    console.log('Error Code:', error.response?.data?.error);
    console.log('Error Description:', error.response?.data?.error_description);
    console.log('HTTP Status:', error.response?.status);
    console.log('Message:', error.message);

    // Provide helpful hints
    console.log('\n💡 TROUBLESHOOTING:');
    if (error.response?.data?.error === 'unsupported_grant_type') {
      console.log('   ⚠️  Your Zoom app does NOT support "account_credentials" flow');
      console.log('   ⚠️  This means:');
      console.log('      1. App type is NOT "Server-to-Server OAuth"');
      console.log('      2. Or Account Credentials are not enabled');
      console.log('   ✓  FIX: Go to Zoom Marketplace and:');
      console.log('      1. Verify app type is "Server-to-Server OAuth"');
      console.log('      2. Check Credentials tab - Account ID should be visible');
      console.log('      3. If not, app needs to be configured or recreated');
    } else if (error.response?.data?.error === 'invalid_client') {
      console.log('   ✓  Client ID or Secret is invalid');
      console.log('   ✓  Go to Zoom Marketplace and:');
      console.log('      1. Copy exact Client ID (no spaces)');
      console.log('      2. Generate new Client Secret');
      console.log('      3. Update .env file');
    } else if (error.response?.data?.error === 'invalid_grant') {
      console.log('   ✓  Check your credentials format');
      console.log('   ✓  Verify Account ID matches Zoom account');
    }

    throw error;
  }
}

/**
 * STEP 2: Create Zoom Meeting (after getting token)
 */
async function createZoomMeeting(accessToken) {
  try {
    console.log('📋 STEP 2: Creating Zoom Meeting');
    console.log('─'.repeat(40));

    // Create meeting for tomorrow at 2 PM
    const meetingTime = new Date();
    meetingTime.setDate(meetingTime.getDate() + 1);
    meetingTime.setHours(14, 0, 0, 0);
    const startTimeISO = meetingTime.toISOString();

    console.log('✓ Meeting details:');
    console.log('   Topic: Node.js Backend Integration Test');
    console.log('   Start: ' + startTimeISO);
    console.log('   Duration: 60 minutes');

    console.log('\n📤 Sending request...');
    console.log('   URL: https://api.zoom.us/v2/users/me/meetings');
    console.log('   Method: POST');
    console.log('   Header: Authorization: Bearer [token]');

    const meetingResponse = await axios.post(
      'https://api.zoom.us/v2/users/me/meetings',
      {
        topic: 'Node.js Backend Integration Test',
        type: 2,  // Scheduled meeting
        start_time: startTimeISO,
        duration: 60,
        timezone: 'UTC',
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          auto_recording: 'cloud'
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,  // ✅ Bearer token
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n✅ SUCCESS! Meeting created');
    console.log('   Meeting ID:', meetingResponse.data.id);
    console.log('   Join URL:', meetingResponse.data.join_url);
    console.log('   Start URL:', meetingResponse.data.start_url);

    return meetingResponse.data;

  } catch (error) {
    console.log('\n❌ FAILED to create meeting');
    console.log('Error:', error.response?.data?.message || error.message);
    console.log('Status:', error.response?.status);
    throw error;
  }
}

/**
 * STEP 3: Clean up (delete test meeting)
 */
async function deleteMeeting(accessToken, meetingId) {
  try {
    console.log('\n📋 STEP 3: Cleaning up (deleting test meeting)');
    console.log('─'.repeat(40));

    await axios.delete(
      `https://api.zoom.us/v2/meetings/${meetingId}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      }
    );

    console.log('✅ Test meeting deleted successfully\n');

  } catch (error) {
    console.log('⚠️  Could not delete meeting (not critical)');
  }
}

/**
 * Run all steps
 */
async function runTest() {
  try {
    // Step 1: Get token
    const token = await getZoomAccessToken();

    // Step 2: Create meeting
    const meeting = await createZoomMeeting(token);

    // Step 3: Clean up
    await deleteMeeting(token, meeting.id);

    // Success!
    console.log('========================================');
    console.log('🎉 ALL TESTS PASSED!');
    console.log('========================================');
    console.log('\nYour Zoom credentials are working correctly!');
    console.log('You can now use the LMS live class feature.\n');

  } catch (error) {
    console.log('\n========================================');
    console.log('❌ TEST FAILED');
    console.log('========================================\n');
    process.exit(1);
  }
}

// Run the test
runTest();
