import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AIAdviceProps {
  advice?: string;
}

export default function AIAdvice({ advice }: AIAdviceProps) {
  return (
    <AnimatePresence>
      {advice && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="p-4 border-l-4 border-l-[var(--color-warning)] bg-[var(--color-warning)]/5 text-[var(--color-warning)] mb-6 font-mono text-sm shadow-sm"
        >
          {advice}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
