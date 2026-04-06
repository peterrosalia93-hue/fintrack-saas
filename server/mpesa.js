// M-Pesa Daraja API Integration
// This is a server-side module - would run on a Node.js backend

const CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY || 'your-consumer-key'
const CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET || 'your-consumer-secret'
const SHORTCODE = process.env.MPESA_SHORTCODE || '174379'
const PASSKEY = process.env.MPESA_PASSKEY || 'your-passkey'
const CALLBACK_URL = process.env.MPESA_CALLBACK_URL || 'https://yourapp.com/callback'

// Get access token
async function getAccessToken() {
  const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64')
  
  const response = await fetch('https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
    headers: {
      'Authorization': `Basic ${auth}`
    }
  })
  
  const data = await response.json()
  return data.access_token
}

// Initiate STK Push
export async function initiateSTK(phone, amount, accountRef, description) {
  try {
    const token = await getAccessToken()
    
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)
    const password = Buffer.from(`${SHORTCODE}${PASSKEY}${timestamp}`).toString('base64')
    
    const payload = {
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerBuyGoodsOnline',
      Amount: Math.ceil(amount),
      PartyA: phone,
      PartyB: SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: CALLBACK_URL,
      AccountReference: accountRef,
      TransactionDesc: description
    }
    
    const response = await fetch('https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    
    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    console.error('M-Pesa Error:', error)
    return { success: false, error: error.message }
  }
}

// Check transaction status
export async function checkTransactionStatus(checkoutRequestId) {
  try {
    const token = await getAccessToken()
    
    const payload = {
      BusinessShortCode: SHORTCODE,
      CheckoutRequestID: checkoutRequestId,
      Password: Buffer.from(`${SHORTCODE}${PASSKEY}${new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)}`).toString('base64'),
      Timestamp: new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14)
    }
    
    const response = await fetch('https://api.safaricom.co.ke/mpesa/stkquery/v1/query', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    
    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

// Subscription pricing
export const SUBSCRIPTION_PLANS = {
  free: {
    name: 'Free',
    price: 0,
    features: ['50 transactions/month', 'Basic reports', '1 device']
  },
  pro: {
    name: 'Pro',
    price: 499,
    features: ['Unlimited transactions', 'Full financial statements', 'Export PDF', 'Priority support']
  },
  business: {
    name: 'Business',
    price: 1499,
    features: ['Everything in Pro', 'Multiple accounts', 'Team members', 'API access', 'Custom branding']
  }
}