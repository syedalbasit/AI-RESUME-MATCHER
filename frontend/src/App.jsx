import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/")
      .then((response) => response.json())
      .then((data) => {
        setMessage(data.message);
      })
      .catch((error) => {
        console.error("Error connecting to backend:", error);
        setMessage("Failed to connect to backend");
      });
  }, []);

  return (
    <div className="app">
      <h1>AI Resume & Job Matcher</h1>
      <h2>{message}</h2>
    </div>
  );
}

export default App;