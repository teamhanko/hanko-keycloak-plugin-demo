import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import RequireAuth from "./components/RequireAuth.jsx";
import Users from "./pages/Users.jsx";
import UserDetails from "./pages/UserDetails.jsx";
import OnLoggedIn from "./components/OnLoggedIn.jsx";
import PageLayout from "./components/PageLayout.jsx";

const App = () => (
    <BrowserRouter>
        <Routes>
          <Route element={<PageLayout />}>
            <Route path="/" element={<OnLoggedIn redirectTo="/users" />} />
            <Route path="/users" element={<RequireAuth redirectTo="/" />}>
              <Route index element={<Users />} />
              <Route path=":userId" element={<UserDetails />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    </BrowserRouter>
);

export default App
