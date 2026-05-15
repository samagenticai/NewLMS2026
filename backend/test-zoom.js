#!/usr/bin/env node

/**
 * Zoom Server-to-Server OAuth Test Script
 * Run this to verify your Zoom credentials are correct
 * 
 * Usage: node test-zoom.js
 */

const axios = require('axios');

async function testZoomCredentials() {
  console.log('\n🧪 Zoom Server-to-Server OAuth Test\n');
  console.log('='.repeat(50));

  // Step 1: Check environment variables
  console.log('\n📋 Step 1: Checking environment variables...');
  
  const clientId = process.env.ZOOM_CLIENT_ID;
  const clientSecret = process.env.ZOOM_CLIENT_SECRET;
  const accountId = process.env.ZOOM_ACCOUNT_ID;

  if (!clientId) {
    console.log('❌ ZOOM_CLIENT_ID is not set in .env');
    return false;
  }
  if (!clientSecret) {
    console.log('❌ ZOOM_CLIENT_SECRET is not set in .env');
    return false;
  }
  if (!accountId) {
    console.log('❌ ZOOM_ACCOUNT_ID is not set in .env');
    return false;
  }

  console.log('✅ ZOOM_CLIENT_ID: ' + clientId.substring(0, 8) + '...');
  console.log('✅ ZOOM_CLIENT_SECRET: ' + clientSecret.substring(0, 8) + '...');
  console.log('✅ ZOOM_ACCOUNT_ID: ' + accountId.substring(0, 8) + '...');

  // Step 2: Test Token Generation
  console.log('\n📋 Step 2: Testing OAuth token generation...');

  try {
    // Create Basic Auth header
    const credentials = `${clientId}:${clientSecret}`;
    const base64Credentials = Buffer.from(credentials).toString('base64');

    // Create URLSearchParams
    const params = new URLSearchParams();
    params.append('grant_type', 'account_credentials');
    params.append('account_id', accountId);

    console.log('  Sending request to: https://zoom.us/oauth/token');
    console.log('  Authorization: Basic [BASE64]');
    console.log('  Body: grant_type=account_credentials&account_id=' + accountId);

    // Request token
    const response = await axios.post(
      'https://zoom.us/oauth/token',
      params,
      {
        headers: {
          'Authorization': `Basic ${base64Credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    console.log('✅ Token received successfully!');
    console.log('   Token Type: ' + response.data.token_type);
    console.log('   Expires In: ' + response.data.expires_in + ' seconds');

    const token = response.data.access_token;

    // Step 3: Test Meeting Creation
    console.log('\n📋 Step 3: Testing meeting creation...');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(14, 0, 0, 0);
    const startTime = tomorrow.toISOString();

    console.log('  Creating test meeting for tomorrow at 2 PM...');
    console.log('  Start time: ' + startTime);

    const meetingResponse = await axios.post(
      'https://api.zoom.us/v2/users/me/meetings',
      {
        topic: 'LMS Test Meeting - ' + new Date().toISOString(),
        type: 2,
        start_time: startTime,
        duration: 60,
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ Meeting created successfully!');
    console.log('   Meeting ID: ' + meetingResponse.data.id);
    console.log('   Join URL: ' + meetingResponse.data.join_url);
    console.log('   Start URL: ' + meetingResponse.data.start_url);

    // Step 4: Delete test meeting
    console.log('\n📋 Step 4: Cleaning up (deleting test meeting)...');

    await axios.delete(
      `https://api.zoom.us/v2/meetings/${meetingResponse.data.id}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    console.log('✅ Test meeting deleted');

    // Success!
    console.log('\n' + '='.repeat(50));
    console.log('🎉 All tests PASSED! Your Zoom setup is correct!\n');
    return true;

  } catch (error) {
    console.log('\n❌ Error during testing:');
    console.log('   Status: ' + error.response?.status);
    console.log('   Error: ' + error.response?.data?.error);
    console.log('   Description: ' + error.response?.data?.error_description);
    console.log('   Message: ' + error.message);

    console.log('\n💡 Troubleshooting tips:');

    if (error.response?.data?.error === 'unsupported_grant_type') {
      console.log('   • Your Zoom app does NOT support Server-to-Server OAuth');
      console.log('   • Go to Zoom Marketplace and verify app type is "Server-to-Server OAuth"');
      console.log('   • If needed, delete this app and create a new one with the correct type');
      console.log('   • Make sure Account Credentials are enabled in the app settings');
    } else if (error.response?.data?.error === 'invalid_client') {
      console.log('   • Client ID or Secret is invalid');
      console.log('   • Go to Zoom Marketplace and regenerate the Client Secret');
      console.log('   • Copy the exact values (no extra spaces)');
      console.log('   • Update your .env file');
    } else if (error.response?.data?.error === 'invalid_grant') {
      console.log('   • Account ID is invalid or credentials are wrong');
      console.log('   • Verify Account ID format: kvKCNulERdqWLiVf46UdPg');
      console.log('   • Check all three credentials in Zoom Marketplace');
    } else {
      console.log('   • Check the error message above for specific details');
      console.log('   • Verify your internet connection');
      console.log('   • Zoom API might be temporarily down');
    }

    console.log('\n' + '='.repeat(50) + '\n');
    return false;
  }
}

// Run test
testZoomCredentials().then(success => {
  process.exit(success ? 0 : 1);
});
