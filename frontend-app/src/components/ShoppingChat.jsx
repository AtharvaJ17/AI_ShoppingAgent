import { useState } from "react";
import useShoppingChat from "../hooks/useShoppingChat";
import useChatScroll from "../hooks/useChatScroll";

function ShoppingChat() {
  const { messages, sendMessage, sendImage, loading } = useShoppingChat();
  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const scrollRef = useChatScroll(messages);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFindSimilar = () => {
    if (!imageFile || loading) return;
    sendImage(imageFile);
    setImageFile(null);
    setImagePreview(null);
  };

  return (
    <div className="shopping-layout">
      <aside className="image-sidebar">
        <h3>Shop by Image</h3>
        <p className="sidebar-caption">
          Upload a photo of a product and I'll find similar items in the store.
        </p>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {imagePreview && (
          <img src={imagePreview} alt="preview" className="image-preview" />
        )}

        <button
          className="find-similar-btn"
          disabled={!imageFile || loading}
          onClick={handleFindSimilar}
        >
          Find similar products
        </button>
      </aside>

      <div className="chat-panel">
        <div className="chat-header">
          <span role="img" aria-label="cart">🛒</span> AI Shopping Assistant
        </div>

        <div className="chat-messages" ref={scrollRef}>
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {loading && <div className="chat-bubble bot typing">Thinking…</div>}
        </div>

        <form className="chat-input-row" onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. I want organic honey under $15 with 4+ rating"
            disabled={loading}
          />
          <button type="submit" disabled={loading}>Send</button>
        </form>
      </div>
    </div>
  );
}

export default ShoppingChat;
