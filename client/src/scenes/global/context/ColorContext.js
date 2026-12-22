import { createContext } from "react";

export const ColorContext = createContext({
  color: "#4F46E5",
  setColor: () => {},
  fontFamily: '"Poppins", sans-serif',
  setFontFamily: () => {},
});
