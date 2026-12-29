import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TransitionProvider } from "./components/TransitionProvider";
import Home from "./pages/Home";
import About from "./pages/About";
import Work from "./pages/Work";
import Arcade from "./pages/Arcade";
import Shop from "./pages/Shop";
import Notes from "./pages/Notes";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <BrowserRouter>
      <TransitionProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/daily/:slug" element={<Home />} />
          <Route path="/diary/:slug" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/work" element={<Work />} />
          <Route path="/arcade" element={<Arcade />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TransitionProvider>
    </BrowserRouter>
  );
}