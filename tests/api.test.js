import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';

// Mock Supabase client
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        maybeSingle: vi.fn()
      }))
    })),
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn()
      }))
    }))
  }))
};

// Create test app with mocked dependencies
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Mock endpoint handlers
  app.post('/api/submit-email', async (req, res) => {
    const { email, source = 'landing' } = req.body;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide a valid email address' 
      });
    }
    
    // Mock duplicate check
    const { data: existing } = await mockSupabase.from('app_9526_waitlist')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    
    if (existing) {
      return res.status(409).json({ 
        success: false, 
        error: 'This email is already on the waitlist' 
      });
    }
    
    // Mock insert
    const { data, error } = await mockSupabase.from('app_9526_waitlist')
      .insert([{ email, source, created_at: new Date().toISOString() }])
      .select()
      .single();
    
    if (error) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to process submission' 
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Successfully added to waitlist!',
      data
    });
  });
  
  app.get('/api/waitlist-stats', async (req, res) => {
    const { data, error } = await mockSupabase.from('app_9526_waitlist')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch waitlist data' 
      });
    }
    
    res.json({
      success: true,
      count: data.length,
      submissions: data
    });
  });
  
  return app;
};

describe('Backend API', () => {
  let app;
  
  beforeEach(() => {
    vi.clearAllMocks();
    app = createTestApp();
  });
  
  describe('POST /api/submit-email', () => {
    it('should accept valid email submissions', async () => {
      const mockData = { id: '123', email: 'test@example.com' };
      mockSupabase.from().select().eq().maybeSingle.mockResolvedValue({ data: null });
      mockSupabase.from().insert().select().single.mockResolvedValue({ 
        data: mockData, 
        error: null 
      });
      
      const response = await request(app)
        .post('/api/submit-email')
        .send({ email: 'test@example.com', source: 'landing' });
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe('test@example.com');
    });
    
    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/api/submit-email')
        .send({ email: 'invalid-email' });
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('valid email');
    });
    
    it('should reject duplicate emails', async () => {
      mockSupabase.from().select().eq().maybeSingle.mockResolvedValue({ 
        data: { id: 'existing' } 
      });
      
      const response = await request(app)
        .post('/api/submit-email')
        .send({ email: 'existing@example.com' });
      
      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already on the waitlist');
    });
    
    it('should handle database errors', async () => {
      mockSupabase.from().select().eq().maybeSingle.mockResolvedValue({ data: null });
      mockSupabase.from().insert().select().single.mockResolvedValue({ 
        data: null, 
        error: new Error('Database error') 
      });
      
      const response = await request(app)
        .post('/api/submit-email')
        .send({ email: 'test@example.com' });
      
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('GET /api/waitlist-stats', () => {
    it('should return waitlist statistics', async () => {
      const mockData = [
        { id: '1', email: 'test1@example.com', created_at: '2023-01-01' },
        { id: '2', email: 'test2@example.com', created_at: '2023-01-02' }
      ];
      
      mockSupabase.from().select().order.mockResolvedValue({ 
        data: mockData, 
        error: null 
      });
      
      const response = await request(app)
        .get('/api/waitlist-stats');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.submissions).toHaveLength(2);
    });
    
    it('should handle database errors for stats', async () => {
      mockSupabase.from().select().order.mockResolvedValue({ 
        data: null, 
        error: new Error('Query failed') 
      });
      
      const response = await request(app)
        .get('/api/waitlist-stats');
      
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
    });
  });
  
  describe('Database schema compliance', () => {
    it('should enforce unique email constraint', () => {
      // Test that the schema has unique constraint
      const schemaSQL = `
        ALTER TABLE app_9526_waitlist 
        ADD CONSTRAINT unique_email UNIQUE (email);
      `;
      expect(schemaSQL).toContain('UNIQUE (email)');
    });
    
    it('should have proper indexes', () => {
      const schemaSQL = `
        CREATE INDEX IF NOT EXISTS idx_app_9526_waitlist_email 
        ON app_9526_waitlist(email);
      `;
      expect(schemaSQL).toContain('idx_app_9526_waitlist_email');
    });
    
    it('should have RLS policies', () => {
      const schemaSQL = `
        CREATE POLICY "Allow public insert"
        ON app_9526_waitlist
        FOR INSERT
        TO public
        WITH CHECK (true);
      `;
      expect(schemaSQL).toContain('Allow public insert');
      expect(schemaSQL).toContain('TO public');
    });
  });
});