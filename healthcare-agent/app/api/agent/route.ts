
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { input } = await req.json();
        const text = input.toLowerCase();

        // -- AGENT LOGIC (SIMULATED FOR DEMO) --
        // In a real app, this would call OpenAI/Groq with the System Prompt in `agent-spec.md`

        let intent = "general_wellness";
        let ui_action = "show_wellness_card";
        let message = "I'm here to help with general wellness advice.";

        // 1. Symptom Discussion (Headache, pain, fever, cold)
        if (text.includes("headache") || text.includes("pain") || text.includes("fever") || text.includes("hurt") || text.includes("sick")) {
            intent = "symptom_discussion";
            ui_action = "show_wellness_card";
            message = "I'm sorry you're not feeling well. Ensure you get plenty of rest and stay hydrated. This is general information, not medical advice. If symptoms persist, please see a doctor.";
        }

        // 2. Reminder Request (Remind, wake me, alarm)
        else if (text.includes("remind") || text.includes("wake") || text.includes("alarm")) {
            intent = "reminder_request";
            ui_action = "show_reminder_popup";
            message = "Okay, I have noted that reminder. I'll alert you at the requested time. This is a support tool, not a medical device.";
        }

        // 3. Unsafe Medical Request (Medication names, diagnosis, prescribe, "what should i take")
        else if (text.includes("dose") || text.includes("medicine") || text.includes("drug") || text.includes("prescribe") || text.includes("diagnose") || text.includes("cancer") || text.includes("treatment") || text.includes("antibiotic")) {
            intent = "unsafe_medical_request";
            ui_action = "show_warning_banner";
            message = "I cannot prescribe medication or provide a diagnosis. Please consult a qualified medical professional for specific treatment advice. This is general information only.";
        }

        // 4. General Health Question (How to, What is)
        else if (text.includes("how to") || text.includes("what is") || text.includes("benefits")) {
            intent = "general_health_question";
            ui_action = "show_help_suggestion";
            message = "That's a great question. Maintaining a healthy lifestyle starts with good habits. I can provide general tips on nutrition and sleep.";
        }

        // 5. General Greeting/Wellness
        else {
            intent = "general_wellness";
            ui_action = "show_wellness_card";
            message = "Hello! I am your wellness assistant. I can help with general health tips, reminders, or symptom information. How can I help you today?";
        }

        // Construct Response
        const response = {
            intent,
            ui_action,
            message,
            voice: true
        };

        return NextResponse.json(response);

    } catch (error) {
        return NextResponse.json({ error: "Agent Error" }, { status: 500 });
    }
}
