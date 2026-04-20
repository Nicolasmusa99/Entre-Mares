import { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Check } from 'lucide-react';

interface NotificationPreferencesProps {
  isVisible: boolean;
}

export function NotificationPreferences({ isVisible }: NotificationPreferencesProps) {
  const [preferences, setPreferences] = useState({
    day30: false,
    day7: false,
    day1: false,
  });
  const [saved, setSaved] = useState(false);

  if (!isVisible) return null;

  const handleToggle = (key: keyof typeof preferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem('entreMares_notifications', JSON.stringify(preferences));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const hasAnySelected = Object.values(preferences).some(v => v);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="mt-8 p-6 bg-[#071317]/40 border border-[#3A5C73]/30 rounded-xl"
    >
      <div className="flex items-start gap-3 mb-4">
        <Bell className="w-5 h-5 text-[#C5A46D] mt-1" />
        <div>
          <h4 className="text-lg text-[#F4F2EE] font-cormorant mb-2">
            ¿Querés que te recordemos?
          </h4>
          <p className="text-sm text-[#F4F2EE]/70 font-cormorant">
            Elegí cuándo querés recibir un email sobre el lanzamiento
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        {[
          { key: 'day30' as const, label: 'Cuando falten 30 días', date: '10 de febrero' },
          { key: 'day7' as const, label: 'Cuando falte 1 semana', date: '5 de marzo' },
          { key: 'day1' as const, label: 'El día anterior', date: '11 de marzo' },
        ].map(({ key, label, date }) => (
          <label
            key={key}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#0A1C26]/40 cursor-pointer transition-colors group"
          >
            <div className="relative">
              <input
                type="checkbox"
                checked={preferences[key]}
                onChange={() => handleToggle(key)}
                className="sr-only"
              />
              <div
                className={`w-5 h-5 rounded border-2 transition-all ${
                  preferences[key]
                    ? 'bg-[#C5A46D] border-[#C5A46D]'
                    : 'border-[#3A5C73] group-hover:border-[#C5A46D]/50'
                }`}
              >
                {preferences[key] && (
                  <Check className="w-4 h-4 text-[#071317] absolute top-0 left-0" strokeWidth={3} />
                )}
              </div>
            </div>
            <div className="flex-1">
              <span className="text-[#F4F2EE] font-cormorant block">
                {label}
              </span>
              <span className="text-xs text-[#F4F2EE]/50 font-cormorant">
                {date}
              </span>
            </div>
          </label>
        ))}
      </div>

      {hasAnySelected && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handleSave}
          disabled={saved}
          className={`w-full px-4 py-2 rounded-lg font-cormorant transition-all ${
            saved
              ? 'bg-[#3A5C73]/40 text-[#F4F2EE]/70'
              : 'bg-[#3A5C73] text-[#F4F2EE] hover:bg-[#C5A46D] hover:text-[#071317]'
          }`}
        >
          {saved ? '✓ Preferencias guardadas' : 'Guardar preferencias'}
        </motion.button>
      )}
    </motion.div>
  );
}
