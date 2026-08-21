import { motion } from 'framer-motion';

export default function RiskMeter({ percent, level }) {
  const color = level==='high' ? '#dc2626' : level==='moderate' ? '#f59e0b' : '#16a34a';
  const bgColor = level==='high' ? 'bg-red-100' : level==='moderate' ? 'bg-amber-100' : 'bg-green-100';
  const circumference = 2*Math.PI*90;
  const strokeDashoffset = circumference - (percent/100)*circumference;

  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative w-52 h-52">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" fill="none" stroke="#e2e8f0" strokeWidth="16" />
          <motion.circle
            cx="100" cy="100" r="90"
            fill="none"
            stroke={color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span initial={{scale:0}} animate={{scale:1}} transition={{delay:0.5, type:'spring'}} className="text-5xl font-bold" style={{color}}>
            {percent}%
          </motion.span>
          <span className={`mt-2 px-3 py-1 rounded-full text-sm font-semibold ${bgColor}`} style={{color}}>
            {level.toUpperCase()} RISK
          </span>
        </div>
      </div>
      <div className="mt-4 flex gap-2 text-xs text-slate-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded-full"></span>Low 0-39</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-amber-500 rounded-full"></span>Mod 40-69</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-600 rounded-full"></span>High 70-100</span>
      </div>
    </div>
  );
}
