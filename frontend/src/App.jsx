import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import InterviewSetup from "./pages/InterviewSetup";
import Interview from "./pages/Interview";
import History from "./pages/History";
import Login from "./pages/Login";

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/" element={<Dashboard/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/interview/setup" element={<InterviewSetup/>}/>
    <Route path="/interview" element={<Interview/>}/>
    <Route path="/history" element={<History/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></BrowserRouter>;
}
