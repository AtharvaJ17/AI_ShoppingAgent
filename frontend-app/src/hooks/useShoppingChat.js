import { useState } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";

// Convert our {text, sender} messages into the {role, content} shape
// that the Django/LangChain agent expects.
const toAgentMessages = (messages) =>
  messages.map((m) => ({
    role: m.sender === "user" ? "user" : "assistant",
    content: m.text,
  }));

const useShoppingChat = () => {
  const [messages, setMessages] = useState([
    {
      text: '👋 Tell me what you want to buy, e.g. "organic honey under $15 with 4+ rating".',
      sender: "bot",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async (message) => {
    const newMessages = [
      ...messages,
      { text: message, sender: "user" },
    ];

    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE}/api/shopping/chat/`,
        {
          messages: toAgentMessages(newMessages),
        }
      );

      const botMessage = response.data.reply;

      setMessages([
        ...newMessages,
        { text: botMessage, sender: "bot" },
      ]);
    } catch (error) {
      console.error("Error fetching AI response:", error);

      // Show the actual error returned by Django
      const backendError =
        error.response?.data?.reply ||
        error.response?.data?.error ||
        error.message ||
        "Unknown error";

      setMessages([
        ...newMessages,
        {
          text: `Backend Error: ${backendError}`,
          sender: "bot",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendImage = async (file) => {
    const newMessages = [
      ...messages,
      {
        text: `Searching by image: ${file.name}`,
        sender: "user",
      },
    ];

    setMessages(newMessages);
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("image", file);

      // Send conversation history BEFORE the image message
      formData.append(
        "messages",
        JSON.stringify(toAgentMessages(messages))
      );

      const response = await axios.post(
        `${API_BASE}/api/shopping/chat/image/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const botMessage = response.data.reply;

      setMessages([
        ...newMessages,
        {
          text: botMessage,
          sender: "bot",
        },
      ]);
    } catch (error) {
      console.error("Error fetching AI response:", error);

      // Show the actual error returned by Django
      const backendError =
        error.response?.data?.reply ||
        error.response?.data?.error ||
        error.message ||
        "Unknown error";

      setMessages([
        ...newMessages,
        {
          text: `Backend Error: ${backendError}`,
          sender: "bot",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return {
    messages,
    sendMessage,
    sendImage,
    loading,
  };
};

export default useShoppingChat;