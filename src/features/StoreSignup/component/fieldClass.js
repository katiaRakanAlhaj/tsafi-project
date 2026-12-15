export const fieldClass = (hasError) =>
  `w-full h-[3.25rem] bg-white rounded-2xl px-4 text-[#1F2A37] placeholder-[#B6B6B6] border transition-colors focus:outline-0 focus:border-primary ${
    hasError ? "border-red-400" : "border-transparent"
  }`;
