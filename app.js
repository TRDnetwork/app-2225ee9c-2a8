import { setupRealtime, teardownRealtime } from './realtime.js';

// Supabase client initialization
let supabase = null;

// DOM Elements
const app = document.getElementById('app');
const loading = document.getElementById('loading');
const authGate = document.getElementById('auth-gate');
const landingContent = document.getElementById('landing-content');
const credentialError = document.getElementById('credential-error');
const demoSignInBtn = document.getElementById('demo-sign-in');
const signOutBtn = document.getElementById('sign-out-btn');

// Form Elements
const waitlistForm = document.getElementById('waitlist-form');
const emailInput = document.getElementById('email-input');
const emailError = document.getElementById('email-error');
const submitBtn = document.getElementById('submit-btn');
const formSuccess = document.getElementById('form-success');
const serverError = document.getElementById('server-error');

const ctaWaitlistForm = document.getElementById('cta-waitlist-form');
const ctaEmailInput = document.getElementById('cta-email-input');
const ctaEmailError = document.getElementById('cta-email-error');
const ctaSubmitBtn = document.getElementById('cta-submit-btn');
const ctaFormSuccess = document.getElementById('cta-form-success');
const ctaServerError = document.getElementById('cta-server-error');

// State
let currentUser = null;

// Initialize the application
async function init() {
    try {
        // Check for Supabase credentials
        if (!window.__SUPABASE_URL__ || !window.__SUPABASE_ANON_KEY__) {
            credentialError.classList.add('show');
            return;
        }

        // Initialize Supabase client
        const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
        supabase = createClient(window.__SUPABASE_URL__, window.__SUPABASE_ANON_KEY__);

        // Try to get session (wrapped in try/catch for sandbox resilience)
        try {
            const { data: { session } } = await supabase.auth.getSession();
            currentUser = session?.user || null;
        } catch (authError) {
            console.warn('Auth session check failed (sandbox likely):', authError);
            currentUser = null;
        }

        // Set up auth state change listener
        supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN') {
                currentUser = session.user;
                await renderApp();
            } else if (event === 'SIGNED_OUT') {
                currentUser = null;
                await renderApp();
            }
        });

        // Demo sign-in button (bypasses real auth for landing page)
        demoSignInBtn.addEventListener('click', async () => {
            // For demo purposes, we'll just set a dummy user and show the landing page
            currentUser = { id: 'demo-user', email: 'demo@example.com' };
            await renderApp();
        });

        // Sign out button
        signOutBtn.addEventListener('click', async () => {
            try {
                await supabase.auth.signOut();
            } catch (error) {
                console.error('Sign out error:', error);
                // Still render app to show auth gate
                currentUser = null;
                await renderApp();
            }
        });

        // Set up form handlers
        setupFormHandlers();

    } catch (error) {
        console.error('Initialization error:', error);
        serverError.textContent = 'Failed to initialize application. Please refresh.';
        serverError.style.display = 'block';
    } finally {
        // Always hide loading and show app, regardless of errors
        loading.style.display = 'none';
        app.classList.add('loaded');
        await renderApp();
    }
}

// Render the appropriate UI based on auth state
async function renderApp() {
    if (!currentUser) {
        authGate.style.display = 'flex';
        landingContent.style.display = 'none';
        teardownRealtime();
    } else {
        authGate.style.display = 'none';
        landingContent.style.display = 'block';
        
        // Set up realtime subscription for waitlist updates (admin view could use this)
        setupRealtime(supabase, (payload) => {
            console.log('Realtime update:', payload);
            // In a real admin dashboard, you might update a live counter here
        });
    }
}

// Set up form validation and submission
function setupFormHandlers() {
    // Hero form
    waitlistForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleFormSubmission(emailInput, emailError, submitBtn, formSuccess, serverError, 'hero');
    });

    emailInput.addEventListener('input', () => {
        validateEmail(emailInput, emailError);
    });

    // CTA form
    ctaWaitlistForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleFormSubmission(ctaEmailInput, ctaEmailError, ctaSubmitBtn, ctaFormSuccess, ctaServerError, 'cta');
    });

    ctaEmailInput.addEventListener('input', () => {
        validateEmail(ctaEmailInput, ctaEmailError);
    });
}

// Validate email format
function validateEmail(input, errorElement) {
    const email = input.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        errorElement.textContent = '';
        return false;
    }
    
    if (!emailRegex.test(email)) {
        errorElement.textContent = 'Please enter a valid email address.';
        return false;
    }
    
    errorElement.textContent = '';
    return true;
}

// Handle form submission to Supabase
async function handleFormSubmission(input, errorElement, button, successElement, serverErrorElement, source) {
    // Reset states
    successElement.classList.remove('show');
    serverErrorElement.textContent = '';
    serverErrorElement.style.display = 'none';
    
    // Validate
    if (!validateEmail(input, errorElement)) {
        return;
    }
    
    const email = input.value.trim();
    
    // Show loading state
    const originalText = button.textContent;
    button.textContent = 'Submitting...';
    button.disabled = true;
    
    try {
        // Insert into waitlist table
        const { error } = await supabase
            .from('app_9526_waitlist')
            .insert([
                { 
                    email: email,
                    source: source || 'landing'
                }
            ]);
        
        if (error) {
            if (error.code === '23505') { // Unique violation
                serverErrorElement.textContent = 'This email is already on the waitlist.';
            } else {
                serverErrorElement.textContent = `Submission failed: ${error.message}`;
            }
            serverErrorElement.style.display = 'block';
            return;
        }
        
        // Success
        successElement.classList.add('show');
        input.value = '';
        
        // Hide success message after 5 seconds
        setTimeout(() => {
            successElement.classList.remove('show');
        }, 5000);
        
    } catch (error) {
        console.error('Submission error:', error);
        serverErrorElement.textContent = 'Network error. Please try again.';
        serverErrorElement.style.display = 'block';
    } finally {
        // Restore button
        button.textContent = originalText;
        button.disabled = false;
    }
}

// Start the app
init();