const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Beacon landing backend is running' });
});

// Email submission endpoint
app.post('/api/submit-email', async (req, res) => {
  try {
    const { email, source = 'landing' } = req.body;

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide a valid email address' 
      });
    }

    // Check if email already exists
    const { data: existing } = await supabase
      .from('app_9526_waitlist')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      return res.status(409).json({ 
        success: false, 
        error: 'This email is already on the waitlist' 
      });
    }

    // Insert into waitlist
    const { data, error } = await supabase
      .from('app_9526_waitlist')
      .insert([
        {
          email,
          source,
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Successfully added to waitlist!',
      data
    });

  } catch (error) {
    console.error('Error submitting email:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to process submission. Please try again.' 
    });
  }
});

// Get waitlist stats (admin endpoint - could add auth middleware)
app.get('/api/waitlist-stats', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('app_9526_waitlist')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      count: data.length,
      submissions: data
    });
  } catch (error) {
    console.error('Error fetching waitlist stats:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch waitlist data' 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Beacon landing backend running on port ${PORT}`);
});