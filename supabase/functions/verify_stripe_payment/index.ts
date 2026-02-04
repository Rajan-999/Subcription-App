import { createClient } from "jsr:@supabase/supabase-js@2";
import Stripe from "npm:stripe@19.1.0";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const supabase = createClient(supabaseUrl, supabaseKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function ok(data: any): Response {
  return new Response(
    JSON.stringify({ code: "SUCCESS", message: "Success", data }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    }
  );
}

function fail(msg: string, code = 400): Response {
  return new Response(
    JSON.stringify({ code: "FAIL", message: msg }),
    {
      status: code,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders
      }
    }
  );
}

async function updateOrderAndCreateSubscription(
  sessionId: string,
  session: Stripe.Checkout.Session,
  paymentMethod: Stripe.PaymentMethod | null
): Promise<boolean> {
  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, status, user_id, plan_id, items")
    .eq("stripe_session_id", sessionId)
    .single();

  if (fetchError || !order) {
    console.error("Failed to fetch order:", fetchError);
    return false;
  }

  if (order.status === "completed") {
    return true;
  }

  if (order.status !== "pending") {
    console.error(`Order status is ${order.status}, cannot complete payment`);
    return false;
  }

  // Format payment method for display
  let paymentMethodType = "Unknown";
  let paymentMethodDetails: any = null;

  if (paymentMethod) {
    const pmType = paymentMethod.type;
    paymentMethodDetails = {
      type: pmType,
      id: paymentMethod.id,
    };

    // Map payment method types to human-readable names
    const paymentTypeMap: { [key: string]: string } = {
      card: "Credit/Debit Card",
      ideal: "iDEAL",
      sepa_debit: "SEPA Direct Debit",
      bancontact: "Bancontact",
      giropay: "Giropay",
      eps: "EPS",
      p24: "Przelewy24",
      alipay: "Alipay",
      wechat_pay: "WeChat Pay",
      link: "Link",
    };

    paymentMethodType = paymentTypeMap[pmType] || pmType;

    // Store additional details based on payment method type
    if (pmType === "card" && paymentMethod.card) {
      paymentMethodDetails.card = {
        brand: paymentMethod.card.brand?.toUpperCase(),
        last4: paymentMethod.card.last4,
        expMonth: paymentMethod.card.exp_month,
        expYear: paymentMethod.card.exp_year,
      };
    }
  }

  const { error: orderError } = await supabase
    .from("orders")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      customer_email: session.customer_details?.email,
      customer_name: session.customer_details?.name,
      stripe_payment_intent_id: session.payment_intent as string,
      payment_method: paymentMethodType,
      payment_method_details: paymentMethodDetails,
    })
    .eq("id", order.id)
    .eq("status", "pending");

  if (orderError) {
    console.error("Failed to update order:", orderError);
    return false;
  }

  if (order.user_id && order.plan_id) {
    const durationDays = order.items[0]?.duration_days || 30;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    const { data: existingSub } = await supabase
      .from("subscriptions")
      .select("id, end_date")
      .eq("user_id", order.user_id)
      .eq("status", "active")
      .single();

    if (existingSub) {
      await supabase
        .from("subscriptions")
        .update({ status: "cancelled" })
        .eq("id", existingSub.id);
    }

    const { error: subError } = await supabase
      .from("subscriptions")
      .insert({
        user_id: order.user_id,
        plan_id: order.plan_id,
        status: "active",
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
      });

    if (subError) {
      console.error("Failed to create subscription:", subError);
      return false;
    }
  }

  return true;
}

Deno.serve(async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const { sessionId } = await req.json();
    if (!sessionId) throw new Error("Missing session_id parameter");

    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeSecretKey) {
      throw new Error("STRIPE_SECRET_KEY not configured");
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2025-08-27.basil",
    });

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return ok({
        verified: false,
        status: session.payment_status,
        sessionId: session.id,
      });
    }

    // Fetch payment method details if available
    let paymentMethod: Stripe.PaymentMethod | null = null;
    if (session.payment_method) {
      const pmId = typeof session.payment_method === "string" 
        ? session.payment_method 
        : session.payment_method.id;
      try {
        paymentMethod = await stripe.paymentMethods.retrieve(pmId);
      } catch (error) {
        console.warn("Could not retrieve payment method:", error);
      }
    }

    const orderUpdated = await updateOrderAndCreateSubscription(sessionId, session, paymentMethod);

    // Extract payment method type for response
    let paymentMethodType = "Unknown";
    if (paymentMethod) {
      const pmType = paymentMethod.type;
      const paymentTypeMap: { [key: string]: string } = {
        card: "Credit/Debit Card",
        ideal: "iDEAL",
        sepa_debit: "SEPA Direct Debit",
        bancontact: "Bancontact",
        giropay: "Giropay",
        eps: "EPS",
        p24: "Przelewy24",
        alipay: "Alipay",
        wechat_pay: "WeChat Pay",
        link: "Link",
      };
      paymentMethodType = paymentTypeMap[pmType] || pmType;
    }

    return ok({
      verified: true,
      status: "paid",
      sessionId: session.id,
      paymentIntentId: session.payment_intent,
      amount: session.amount_total,
      currency: session.currency,
      customerEmail: session.customer_details?.email,
      customerName: session.customer_details?.name,
      paymentMethodType,
      orderUpdated,
    });
  } catch (error) {
    console.error("Payment verification failed:", error);
    return fail(error instanceof Error ? error.message : "Payment verification failed", 500);
  }
});
