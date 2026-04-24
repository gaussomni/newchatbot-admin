import { X, Plus, Clock } from 'lucide-react';

interface DaySchedule {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface BusinessHoursPickerProps {
  value: {
    enabled: boolean;
    schedule: DaySchedule[];
    outOfOfficeMessage: string;
  };
  onChange: (value: any) => void;
}

const DAYS_OF_WEEK = [
  { id: 0, name: 'Domingo' },
  { id: 1, name: 'Segunda-feira' },
  { id: 2, name: 'Terça-feira' },
  { id: 3, name: 'Quarta-feira' },
  { id: 4, name: 'Quinta-feira' },
  { id: 5, name: 'Sexta-feira' },
  { id: 6, name: 'Sábado' },
];

export function BusinessHoursPicker({ value, onChange }: BusinessHoursPickerProps) {
  const { enabled, schedule, outOfOfficeMessage } = value;

  const toggleEnabled = () => {
    onChange({ ...value, enabled: !enabled });
  };

  const updateMessage = (msg: string) => {
    onChange({ ...value, outOfOfficeMessage: msg });
  };

  const addDay = (dayId: number) => {
    if (schedule.some(s => s.dayOfWeek === dayId)) return;
    onChange({
      ...value,
      schedule: [...schedule, { dayOfWeek: dayId, startTime: '08:00', endTime: '18:00' }].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
    });
  };

  const removeDay = (dayId: number) => {
    onChange({
      ...value,
      schedule: schedule.filter(s => s.dayOfWeek !== dayId)
    });
  };

  const updateDayTime = (dayId: number, field: 'startTime' | 'endTime', time: string) => {
    onChange({
      ...value,
      schedule: schedule.map(s => s.dayOfWeek === dayId ? { ...s, [field]: time } : s)
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-100 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${enabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-400'}`}>
            <Clock size={18} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-200">Ativar Horário Comercial</p>
            <p className="text-[10px] text-gray-400">Restringir o bot a horários específicos</p>
          </div>
        </div>
        <button
          onClick={toggleEnabled}
          role="switch"
          aria-checked={enabled}
          aria-label="Ativar Horário Comercial"
          className={`w-11 h-6 rounded-full relative transition-colors ${enabled ? 'bg-blue-600' : 'bg-gray-300'}`}
        >
          <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>

      {enabled && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Configuração Semanal</label>
            <div className="grid grid-cols-1 gap-2">
              {DAYS_OF_WEEK.map(day => {
                const daySched = schedule.find(s => s.dayOfWeek === day.id);
                return (
                  <div key={day.id} className="flex items-center justify-between p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 hover:border-blue-200 transition-all group">
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-300 w-24">{day.name}</span>
                    
                    {daySched ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          value={daySched.startTime}
                          onChange={(e) => updateDayTime(day.id, 'startTime', e.target.value)}
                          className="px-2 py-1 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded text-xs outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <span className="text-gray-300 text-[10px] font-bold">até</span>
                        <input
                          type="time"
                          value={daySched.endTime}
                          onChange={(e) => updateDayTime(day.id, 'endTime', e.target.value)}
                          className="px-2 py-1 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded text-xs outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => removeDay(day.id)}
                          className="ml-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addDay(day.id)}
                        className="flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold text-blue-600 border border-blue-100 rounded-lg hover:bg-blue-50 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Plus size={12} />
                        Adicionar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Mensagem de Ausência</label>
            <textarea
              value={outOfOfficeMessage}
              onChange={(e) => updateMessage(e.target.value)}
              rows={3}
              placeholder="Desculpe, estamos fora do horário de atendimento..."
              className="w-full px-4 py-3 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/30 text-xs leading-relaxed"
            />
          </div>
        </div>
      )}
    </div>
  );
}
