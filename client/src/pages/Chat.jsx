import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

function Chat({ user }) {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const boxRef = useRef(null);

  async function loadMessages() {
    try {
      const res = await api.get("/appointments/" + id + "/messages");
      setMessages(res.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // load the messages now and then every 4 seconds (simple polling)
  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 4000);
    return () => clearInterval(timer);
  }, [id]);

  // keep the newest message in view
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages.length]);

  async function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api.post("/appointments/" + id + "/messages", { text });
      setText("");
      loadMessages();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  if (error) return <div className="container"><div className="empty">{error}</div></div>;

  return (
    <div className="container">
      <h1>Chat</h1>
      <div className="chat-box" ref={boxRef}>
        {messages.length === 0 && <p className="grey center">No messages yet. Say hello!</p>}
        {messages.map((message) => (
          <div key={message._id} className={message.sender._id === user._id ? "bubble mine" : "bubble"}>
            <p className="grey small">{message.sender._id === user._id ? "You" : message.sender.name}</p>
            <p>{message.text}</p>
          </div>
        ))}
      </div>
      <form className="row" style={{ marginTop: 12 }} onSubmit={handleSend}>
        <input className="inline-input" style={{ flex: 1 }} maxLength="500" placeholder="Type a message" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn" type="submit">Send</button>
      </form>
      <p style={{ marginTop: 12 }}><Link to={user.role === "customer" ? "/orders" : "/requests"}>← Back to bookings</Link></p>
    </div>
  );
}

export default Chat;
