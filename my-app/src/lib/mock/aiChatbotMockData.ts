export interface ChatbotMessageItem {
  id: string;
  sender: "user" | "assistant";
  content: string;
  timestamp: string;
  metricPreview?: {
    label: string;
    value: string;
    percentage: number;
    followUp: string;
  };
}

export interface ChatbotConversationItem {
  id: string;
  title: string;
  timeLabel: string;
  messages: ChatbotMessageItem[];
}

export const CHATBOT_QUICK_PROMPTS: string[] = [
  "How can I check available beds?",
  "Summarize today's emergency protocol",
  "Steps for new patient admission",
  "List active hospital departments",
];

export const INITIAL_CHATBOT_CONVERSATIONS: ChatbotConversationItem[] = [
  {
    id: "conv-bed-availability",
    title: "Bed availability",
    timeLabel: "Today • 10:24 AM",
    messages: [
      {
        id: "msg-1",
        sender: "user",
        content: "How can I check available beds?",
        timestamp: "10:24 AM",
      },
      {
        id: "msg-2",
        sender: "assistant",
        content:
          "You can check available beds through the Hospital Overview and Bed Management workspace. Here is a sample static preview of current ward capacity:",
        timestamp: "10:25 AM",
        metricPreview: {
          label: "Available Beds",
          value: "24 / 100",
          percentage: 24,
          followUp: "Select a quick prompt below or start a new chat to explore the workspace.",
        },
      },
    ],
  },
  {
    id: "conv-emergency-protocol",
    title: "Emergency protocol",
    timeLabel: "Today • 09:40 AM",
    messages: [
      {
        id: "msg-3",
        sender: "user",
        content: "What is the standard ER triage handover protocol?",
        timestamp: "09:40 AM",
      },
      {
        id: "msg-4",
        sender: "assistant",
        content:
          "Standard triage handover covers Airway/Breathing/Circulation stabilization, priority tagging (Critical, High, Medium), and immediate notification to the Emergency & Trauma desk.",
        timestamp: "09:41 AM",
      },
    ],
  },
  {
    id: "conv-admission-steps",
    title: "Patient admission steps",
    timeLabel: "Yesterday • 04:20 PM",
    messages: [
      {
        id: "msg-5",
        sender: "user",
        content: "Walk me through the new patient admission steps.",
        timestamp: "04:20 PM",
      },
      {
        id: "msg-6",
        sender: "assistant",
        content:
          "1. Register patient demographics and emergency contact at Reception. 2. Assign department and attending physician. 3. Confirm ward/bed availability and record baseline vitals.",
        timestamp: "04:21 PM",
      },
    ],
  },
  {
    id: "conv-department-info",
    title: "Department info",
    timeLabel: "18 Dec • 01:12 PM",
    messages: [
      {
        id: "msg-7",
        sender: "user",
        content: "Which departments have 24/7 on-call coverage?",
        timestamp: "01:12 PM",
      },
      {
        id: "msg-8",
        sender: "assistant",
        content:
          "Emergency & Trauma, Cardiology ICU, General Medicine, and Neurology maintain 24/7 on-call physician and nursing coverage.",
        timestamp: "01:13 PM",
      },
    ],
  },
];
