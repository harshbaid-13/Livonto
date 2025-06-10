"use client"
import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
function ModeToggle() {
  const { theme, setTheme } = useTheme();
  useEffect(() => {
      setTheme("light");
  }, []);
  return (
    <button
      className="flex items-center justify-center border-input bg-white cursor-pointer rounded-lg h-10 w-10 dark:border-0 border-2 border-[#7847ae]"
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-[#7847ae]" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-[#7847ae]" />
    </button>
  );
}
export { ModeToggle };