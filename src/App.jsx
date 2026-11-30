import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";

function App() {
  return (
    <>
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<h1>SWAPP - Home</h1>} />
          <Route path="/items" element={<h1>Explore Items</h1>} />
          <Route path="/services" element={<h1>Services</h1>} />
          <Route path="/requests" element={<h1>Requests</h1>} />
          <Route path="/login" element={<h1>Login</h1>} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile" element={<h1>Profile</h1>} />
        </Routes>
      </main>
    </>
  );
}

export default App;