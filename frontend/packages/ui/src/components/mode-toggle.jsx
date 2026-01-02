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
      className="p-2 text-[#5F259F] hover:bg-slate-100 font-medium transition-all duration-300 hover:shadow-lg flex items-center justify-center border-input bg-white cursor-pointer rounded-lg dark:border-2 dark:border-input border-2 border-[#7847ae]"
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-4 w-4 sm:h-5 sm:w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-[#7847ae]" />
      <Moon className="absolute h-4 w-4 sm:h-5 sm:w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-[#7847ae]" />
    </button>
  );
}
export { ModeToggle };