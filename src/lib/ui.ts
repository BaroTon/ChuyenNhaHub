export const inputClass =
  'w-full rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[13.5px] text-[#1c1c1e] outline-none transition-colors focus:border-violet-400 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white dark:focus:border-violet-500'

export const labelClass = 'mb-1 block text-[12.5px] font-medium text-[#3c3c43]/60 dark:text-white/50'

export const primaryButtonClass =
  'rounded-lg bg-violet-600 px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50'

export const ghostButtonClass =
  'rounded-lg border border-black/[0.08] px-3 py-2 text-[13px] font-medium text-[#3c3c43]/70 transition-colors hover:bg-black/[0.04] dark:border-white/[0.1] dark:text-white/60 dark:hover:bg-white/[0.06]'

// Native <option> popups are OS-rendered but still honor color/background-color
// set on the DOM node, so this keeps the dropdown list in sync with the app's theme.
export const optionClass = 'bg-white text-[#1c1c1e] dark:bg-[#1c1c1e] dark:text-white'
