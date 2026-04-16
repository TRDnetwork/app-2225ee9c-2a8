// realtime.js - Module for Supabase realtime subscriptions

let channels = [];

/**
 * Set up realtime subscriptions for waitlist table
 * @param {object} supabase - Supabase client instance
 * @param {function} onChange - Callback function when changes occur
 */
export function setupRealtime(supabase, onChange) {
    // Clear any existing channels
    teardownRealtime();
    
    // Subscribe to waitlist table changes
    const waitlistChannel = supabase
        .channel('app_9526_waitlist_changes')
        .on(
            'postgres_changes',
            {
                event: '*', // INSERT, UPDATE, DELETE
                schema: 'public',
                table: 'app_9526_waitlist'
            },
            (payload) => {
                console.log('Waitlist change:', payload);
                if (typeof onChange === 'function') {
                    onChange(payload);
                }
            }
        )
        .subscribe();
    
    channels.push(waitlistChannel);
    
    console.log('Realtime subscriptions established');
}

/**
 * Tear down all realtime subscriptions
 */
export function teardownRealtime() {
    channels.forEach(channel => {
        supabase.removeChannel(channel);
    });
    channels = [];
    console.log('Realtime subscriptions removed');
}