import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { createHmac } from "node:crypto";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface PaymentRequest {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  planType: string;
  amount: number;
  paymentType: "subscription" | "topup";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const razorpaySecret = Deno.env.get("RAZORPAY_KEY_SECRET")!;

    const authHeader = req.headers.get("Authorization")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      planType,
      amount,
      paymentType,
    }: PaymentRequest = await req.json();

    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generatedSignature = createHmac("sha256", razorpaySecret)
      .update(text)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return new Response(JSON.stringify({ error: "Invalid payment signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: userProfile, error: profileError } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !userProfile) {
      return new Response(JSON.stringify({ error: "User profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase.from("payments").insert([
      {
        user_id: user.id,
        plan_type: planType,
        amount,
        razorpay_payment_id,
        payment_type: paymentType,
      },
    ]);

    const updateData: any = {};

    if (paymentType === "subscription") {
      const now = new Date();
      let expiryDate = new Date();

      if (planType === "day") {
        expiryDate.setDate(now.getDate() + 1);
      } else if (planType === "week") {
        expiryDate.setDate(now.getDate() + 7);
      } else if (planType === "month") {
        expiryDate.setMonth(now.getMonth() + 1);
      }

      updateData.plan_type = planType;
      updateData.plan_expiry = expiryDate.toISOString();
    } else if (paymentType === "topup") {
      const extraAnswers = planType === "topup_10" ? 10 : 20;
      updateData.daily_answers_cap = userProfile.daily_answers_cap + extraAnswers;
    }

    await supabase.from("users").update(updateData).eq("id", user.id);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Payment processed successfully",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing payment:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
