import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { GoogleGenerativeAI } from "npm:@google/generative-ai@0.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GenerateRequest {
  subject: string;
  topic: string;
  answerType: "2mark" | "5mark" | "10mark";
  educationLevel: "school" | "college";
  includeDiagram: boolean;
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
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY")!;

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

    const { subject, topic, answerType, educationLevel, includeDiagram }: GenerateRequest =
      await req.json();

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

    const today = new Date().toISOString().split("T")[0];
    let dailyUsed = userProfile.daily_answers_used;
    let dailyCap = userProfile.daily_answers_cap;

    if (userProfile.daily_reset_date !== today) {
      dailyUsed = 0;
      await supabase
        .from("users")
        .update({
          daily_answers_used: 0,
          daily_reset_date: today,
        })
        .eq("id", user.id);
    }

    if (dailyUsed >= dailyCap) {
      return new Response(
        JSON.stringify({ error: "DAILY_LIMIT_REACHED", message: "You've reached today's limit" }),
        {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const isPaidUser = userProfile.plan_type !== "free" &&
      userProfile.plan_expiry &&
      new Date(userProfile.plan_expiry) > new Date();

    if (!isPaidUser) {
      const freeLimit = 2;
      let currentCount = 0;
      let columnName = "";

      if (answerType === "2mark") {
        currentCount = userProfile.searches_2mark;
        columnName = "searches_2mark";
      } else if (answerType === "5mark") {
        currentCount = userProfile.searches_5mark;
        columnName = "searches_5mark";
      } else {
        currentCount = userProfile.searches_10mark;
        columnName = "searches_10mark";
      }

      if (currentCount >= freeLimit) {
        return new Response(
          JSON.stringify({
            error: "FREE_LIMIT_REACHED",
            message: `You've used all free ${answerType} answers. Upgrade to continue!`,
            answerType,
          }),
          {
            status: 403,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    let prompt = "";
    const diagramInstruction = includeDiagram
      ? " Include a clear ASCII diagram or detailed diagram description."
      : "";

    if (educationLevel === "school") {
      if (answerType === "2mark") {
        prompt = `Write a 2-mark answer for a Class 10-12 board exam on the topic "${topic}" in subject "${subject}". Format: Simple definition + one key point. Maximum 4 lines. Use simple language suitable for CBSE/State board exams.${diagramInstruction}`;
      } else if (answerType === "5mark") {
        prompt = `Write a 5-mark answer for a Class 10-12 board exam on the topic "${topic}" in subject "${subject}". Format: Introduction + 3-4 main points with neat headings + conclusion. Write in the style of a board exam topper. Use clear headings and structured format.${diagramInstruction}`;
      } else {
        prompt = `Write a detailed 10-mark answer for a Class 10-12 board exam on the topic "${topic}" in subject "${subject}". Format: Detailed introduction + 6-8 main points with clear subheadings + conclusion. Write exactly how a topper writes in board exams. Include all relevant facts, explanations, and examples.${diagramInstruction}`;
      }
    } else {
      if (answerType === "2mark") {
        prompt = `Write a 2-mark answer for a university exam on the topic "${topic}" in subject "${subject}". Format: Technical definition + brief explanation. Use university-level terminology and be precise.${diagramInstruction}`;
      } else if (answerType === "5mark") {
        prompt = `Write a 5-mark answer for a university exam on the topic "${topic}" in subject "${subject}". Format: Detailed explanation + underlying theory + real-world applications + conclusion. Make it approximately 300-400 words. Use university examination style.${diagramInstruction}`;
      } else {
        prompt = `Write a comprehensive 10-mark essay-style answer for a university exam on the topic "${topic}" in subject "${subject}". Format: In-depth introduction + detailed theory + derivations/proofs where applicable + real-world applications + critical analysis + conclusion. Minimum 600 words. Use proper university paper format with headings and subheadings.${diagramInstruction}`;
      }
    }

    const result = await model.generateContent(prompt);
    const response = result.response;
    const answerContent = response.text();

    await supabase.from("answers").insert([
      {
        user_id: user.id,
        subject,
        topic,
        answer_type: answerType,
        education_level: educationLevel,
        include_diagram: includeDiagram,
        answer_content: answerContent,
      },
    ]);

    const updateData: any = {
      daily_answers_used: dailyUsed + 1,
      total_answers_generated: userProfile.total_answers_generated + 1,
    };

    if (!isPaidUser) {
      if (answerType === "2mark") {
        updateData.searches_2mark = userProfile.searches_2mark + 1;
      } else if (answerType === "5mark") {
        updateData.searches_5mark = userProfile.searches_5mark + 1;
      } else {
        updateData.searches_10mark = userProfile.searches_10mark + 1;
      }
    }

    await supabase.from("users").update(updateData).eq("id", user.id);

    return new Response(
      JSON.stringify({
        answer: answerContent,
        remainingDaily: dailyCap - dailyUsed - 1,
        totalGenerated: userProfile.total_answers_generated + 1,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error generating answer:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
