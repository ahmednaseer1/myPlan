import { fetchUser, takeUsername } from "./services/service";
import UserCreatePage from "./pages/userCreatePage";
import Home from "./pages/home";
import { useApp } from "./context/context";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function App() {
  const { userId, setUserId, setUserName } = useApp();

  useEffect(() => {
    const init = async () => {
      const id = fetchUser();
      if (!id) return;

      setUserId(id);

      const user = await takeUsername(id);
      setUserName(user?.username || "");
    };

    init();
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("/sw.js");
    }
}, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={userId ? <Home /> : <Navigate to="/createUser" />}
        />
        <Route
          path="/createUser"
          element={!userId ? <UserCreatePage /> : <Navigate to="/" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
