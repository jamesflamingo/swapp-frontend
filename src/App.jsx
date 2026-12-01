import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Items from "./pages/Items";
import Services from "./pages/Services";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<h1>SWAPP - Home</h1>} />
          <Route path="/items" element={<Items />} />
          <Route path="/services" element={<Services />} />
          <Route path="/requests" element={<h1>Requests</h1>} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <h1>Profile</h1>
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;