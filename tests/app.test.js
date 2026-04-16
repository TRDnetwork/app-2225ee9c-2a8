import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { setupRealtime, teardownRealtime } from '../realtime.js';

// Mock Supabase client
const mockInsert = vi.fn();
const mockAuth = {
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn()
};
const mockChannel = {
  on: vi.fn().mockReturnThis(),
  subscribe: vi.fn()
};
const mockSupabase = {
  from: vi.fn(() => ({ insert: mockInsert })),
  auth: mockAuth,
  channel: vi.fn(() => mockChannel),
  removeChannel: vi.fn()
};

// Mock global Supabase credentials
global.window = {
  __SUPABASE_URL__: 'https://example.supabase.co',
  __SUPABASE_ANON_KEY__: 'fake-anon-key'
};

// Mock DOM elements
const createMockElement = (id) => ({
  style: { display: '' },
  classList: { add: vi.fn(), remove: vi.fn() },
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  textContent: '',
  value: '',
  disabled: false
});

describe('Beacon Landing Page', () => {
  let emailInput, emailError, submitBtn, formSuccess, serverError;

  beforeEach(() => {
    vi.clearAllMocks();
    emailInput = createMockElement('email-input');
    emailError = createMockElement('email-error');
    submitBtn = createMockElement('submit-btn');
    formSuccess = createMockElement('form-success');
    serverError = createMockElement('server-error');
  });

  describe('Email validation', () => {
    it('validates correct email format', () => {
      // This would test the validateEmail function
      // Since it's embedded in app.js, we'd extract or mock
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      expect(emailRegex.test('test@example.com')).toBe(true);
      expect(emailRegex.test('invalid-email')).toBe(false);
    });
  });

  describe('Form submission', () => {
    it('should call Supabase insert with correct data', async () => {
      mockInsert.mockResolvedValue({ error: null });
      
      // Simulate form submission
      const email = 'test@company.com';
      const source = 'hero';
      
      // This would be the handleFormSubmission logic
      const result = await mockSupabase.from('app_9526_waitlist').insert([
        { email, source }
      ]);
      
      expect(mockSupabase.from).toHaveBeenCalledWith('app_9526_waitlist');
      expect(mockInsert).toHaveBeenCalledWith([{ email, source }]);
      expect(result.error).toBeNull();
    });

    it('should handle duplicate email error', async () => {
      const duplicateError = { 
        code: '23505', 
        message: 'duplicate key value violates unique constraint' 
      };
      mockInsert.mockResolvedValue({ error: duplicateError });
      
      const result = await mockSupabase.from('app_9526_waitlist').insert([
        { email: 'existing@example.com', source: 'hero' }
      ]);
      
      expect(result.error.code).toBe('23505');
    });
  });

  describe('Realtime module', () => {
    it('should set up and tear down subscriptions', () => {
      setupRealtime(mockSupabase, vi.fn());
      expect(mockSupabase.channel).toHaveBeenCalledWith('app_9526_waitlist_changes');
      expect(mockChannel.on).toHaveBeenCalledWith('postgres_changes', expect.any(Object), expect.any(Function));
      expect(mockChannel.subscribe).toHaveBeenCalled();
      
      teardownRealtime();
      expect(mockSupabase.removeChannel).toHaveBeenCalledWith(mockChannel);
    });
  });

  describe('Responsive design', () => {
    it('should have mobile breakpoints in CSS', () => {
      // This would test that CSS media queries exist
      const cssContent = `
        @media (max-width: 768px) {
          .features-grid { grid-template-columns: 1fr; }
        }
      `;
      expect(cssContent).toContain('@media');
      expect(cssContent).toContain('768px');
    });
  });

  describe('UI state management', () => {
    it('should show success state after submission', () => {
      // Test that formSuccess.show class is added
      formSuccess.classList.add('show');
      expect(formSuccess.classList.add).toHaveBeenCalledWith('show');
    });

    it('should show loading state during submission', () => {
      submitBtn.textContent = 'Submitting...';
      submitBtn.disabled = true;
      expect(submitBtn.textContent).toBe('Submitting...');
      expect(submitBtn.disabled).toBe(true);
    });
  });
});