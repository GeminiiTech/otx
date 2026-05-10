import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-paystack-signature',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

// HMAC SHA512 over the raw request body, hex-encoded, compared against
// Paystack's x-paystack-signature header.
async function verifySignature(rawBody: string, signature: string, secret: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody));
  const computed = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return computed === signature;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (!PAYSTACK_SECRET_KEY) {
    return json({ error: 'PAYSTACK_SECRET_KEY is not configured on the Edge Function' }, 500);
  }

  try {
    const signature = req.headers.get('x-paystack-signature');
    const rawBody = await req.text();

    // CASE 1: Webhook from Paystack (verify HMAC, then act on event).
    if (signature) {
      const valid = await verifySignature(rawBody, signature, PAYSTACK_SECRET_KEY);
      if (!valid) {
        return new Response('Invalid signature', { status: 400, headers: corsHeaders });
      }

      const body = JSON.parse(rawBody);
      if (body.event === 'charge.success') {
        const reference = body.data?.reference;
        if (reference && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
          const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
          await supabase
            .from('orders')
            .update({ status: 'paid' })
            .eq('reference', reference);
        }
      }

      return new Response('Webhook processed', { status: 200, headers: corsHeaders });
    }

    // CASE 2: Verification request from frontend.
    const { reference } = JSON.parse(rawBody || '{}');
    if (!reference) {
      return json({ error: 'Reference is required' }, 400);
    }

    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
    });
    const result = await response.json();

    if (result.status && result.data?.status === 'success') {
      return json({ verified: true, data: result.data });
    }
    // Return 200 even when not verified so the client can read `verified: false`
    // from the body cleanly instead of going through supabase-js' error path.
    return json({ verified: false, data: result.data ?? null });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
