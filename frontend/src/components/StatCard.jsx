import { motion } from 'framer-motion';

export default function StatCard({ label, value, accent = 'text-slate-900 dark:text-white', icon }) {
  return (
    <motion.div
      className="card-surface p-5"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {icon && <span className="text-lg opacity-80">{icon}</span>}
      </div>
      <p className={`mt-2 text-2xl font-bold ${accent}`}>{value}</p>
    </motion.div>
  );
}
