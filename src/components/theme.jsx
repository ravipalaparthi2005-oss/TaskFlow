import { jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext({
  theme: "dark",
  toggle: () => {},
});
const KEY = "taskflow.theme";
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    const stored = localStorage.getItem(KEY) ?? "dark";
    setTheme(stored);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem(KEY, theme);
  }, [theme]);
  return /* @__PURE__ */ jsx(ThemeContext.Provider, {
    value: { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) },
    children,
  });
}
const useTheme = () => useContext(ThemeContext);
export { ThemeProvider, useTheme };
