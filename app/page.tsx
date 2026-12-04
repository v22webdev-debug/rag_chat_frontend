"use client";

import { useState } from "react";
import axios from "axios";
import { Send, Upload, Bot, User } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! Ask me anything about your uploaded documents.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const formData = new FormData();

    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    try {
      setUploading(true);

      const response = await axios.post(
        "http://localhost:8000/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(response.data);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Uploaded ${files.length} file(s) successfully.`,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "File upload failed.",
        },
      ]);
    } finally {
      setUploading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);

    setInput("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8000/query",
        {
          query: input,
        }
      );

      const botMessage: Message = {
        role: "assistant",
        content: response.data.answer || "No response returned.",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0f172a] text-white flex">
      {/* Sidebar */}
      <div className="w-72 bg-[#111827] border-r border-gray-800 p-4 hidden md:flex flex-col">
        <h1 className="text-2xl font-bold mb-6">RAG AI</h1>

        <label className="w-full flex flex-col items-center justify-center gap-3 transition p-6 rounded-xl border-2 border-dashed cursor-pointer border-gray-600 bg-[#1f2937] hover:bg-[#2b3548]">
          <input
            type="file"
            multiple
            className="hidden"
            onChange={handleUpload}
          />

          <Upload size={28} />

          <div className="text-center">
            <p className="font-medium">
              {uploading ? "Uploading..." : "Upload Documents"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Click to upload files
            </p>
          </div>
        </label>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">
        <div className="border-b border-gray-800 p-4 bg-[#111827]">
          <h2 className="text-xl font-semibold">
            AI RAG Chat Assistant
          </h2>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-3 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="bg-blue-600 p-2 rounded-full h-fit">
                  <Bot size={18} />
                </div>
              )}

              <div
                className={`max-w-2xl px-4 py-3 rounded-2xl ${
                  msg.role === "user" ? "bg-blue-600" : "bg-[#1e293b]"
                }`}
              >
                <p className="text-sm">{msg.content}</p>
              </div>

              {msg.role === "user" && (
                <div className="bg-gray-700 p-2 rounded-full h-fit">
                  <User size={18} />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t border-gray-800 p-4 bg-[#111827]">
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Ask something about your documents..."
              className="flex-1 bg-[#1e293b] border border-gray-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />

            <button
              onClick={sendMessage}
              className="bg-blue-600 hover:bg-blue-700 transition px-5 rounded-xl flex items-center justify-center"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}