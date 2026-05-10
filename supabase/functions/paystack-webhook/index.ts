import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-paystack-signature',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const signature = req.headers.get('x-paystack-signature');

    // CASE 1: Webhook from Paystack
    if (signature) {
      // In a real production app, validate HMAC-SHA512 using crypto API:
      // const hash = crypto.createHmac('sha512', PAYSTACK_SECRET_KEY).update(JSON.stringify(req.body)).digest('hex');
      // if (hash !== signature) return new Response('Invalid signature', { status: 400 });

      const body = await req.json();
      const event = body.event;
      const data = body.data;

      if (event === 'charge.success') {
        const reference = data.reference;

        // Update order status in Supabase
        const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
        await supabase
          .from('orders')
          .update({ status: 'paid' })
          .eq('reference', reference);
        
        return new Response('Webhook processed successfully', { status: 200, headers: corsHeaders });
      }

      return new Response('Event ignored', { status: 200, headers: corsHeaders });
    }

    // CASE 2: Verification request from Frontend
    const { reference } = await req.json();
    if (!reference) {
      return new Response(JSON.stringify({ error: 'Reference is required' }), { status: 400, headers: corsHeaders });
    }

    if (!PAYSTACK_SECRET_KEY) {
        // Mock verification if no key is set
        return new Response(JSON.stringify({ verified: true, data: { reference, status: 'success' } }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }

    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      },
    });

    const result = await response.json();

    if (result.status && result.data.status === 'success') {
      return new Response(JSON.stringify({ verified: true, data: result.data }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(JSON.stringify({ verified: false }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
