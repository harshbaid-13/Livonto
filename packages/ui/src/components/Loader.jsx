import { LoaderCircle } from "lucide-react";

const Loader = () => {
  return (
    <div className="flex items-center justify-center min-h-[200px] w-full">
      <LoaderCircle className="w-16 h-16 text-[#5F259F] animate-spin" />
    </div>
  );
};

export {Loader}; 