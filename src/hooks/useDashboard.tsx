import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  getBusiestHoursService, 
  getSessionVolumeService, 
  getMessageVolumeService,
  getRealTimeSummaryService,
  getOperatorStatusService
} from '../services/reports';
import type {
  TBusiestHoursRow,
  TSessionVolumeRow,
  TMessageVolumeRow,
  TRealTimeSummary,
  TOperatorStatusRow
} from '../services/reports';

export default function useDashboard(organizationId?: string) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busiestHours, setBusiestHours] = useState<TBusiestHoursRow[]>([]);
  const [sessionVolume, setSessionVolume] = useState<TSessionVolumeRow[]>([]);
  const [messageVolume, setMessageVolume] = useState<TMessageVolumeRow[]>([]);
  const [realTime, setRealTime] = useState<TRealTimeSummary | null>(null);
  const [operators, setOperators] = useState<TOperatorStatusRow[]>([]);

  const fetchData = useCallback(async () => {
    if (!organizationId) return;
    
    try {
      const [hoursRes, sessionsRes, messagesRes, realTimeRes, operatorsRes] = await Promise.all([
        getBusiestHoursService({ organizationId }),
        getSessionVolumeService({ organizationId }),
        getMessageVolumeService({ organizationId }),
        getRealTimeSummaryService(organizationId),
        getOperatorStatusService(organizationId)
      ]);

      if (hoursRes.success) setBusiestHours(hoursRes.data);
      if (sessionsRes.success) setSessionVolume(sessionsRes.data);
      if (messagesRes.success) setMessageVolume(messagesRes.data);
      if (realTimeRes.success) setRealTime(realTimeRes);
      if (operatorsRes.success) setOperators(operatorsRes.data);
      
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    setLoading(true);
    fetchData();

    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Transform busiestHours into trafficData for AreaChart
  const trafficData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({
      time: `${i.toString().padStart(2, '0')}:00`,
      bot: 0,
      human: 0,
      volume: 0
    }));

    busiestHours.forEach(row => {
      const h = row._id.hour;
      if (h >= 0 && h < 24) {
        if (row._id.direction === 'OUT') {
          hours[h].bot += row.count;
        } else {
          hours[h].human += row.count;
        }
        hours[h].volume += row.count;
      }
    });

    return hours;
  }, [busiestHours]);

  // Transform sessionVolume into channelData for PieChart
  const channelData = useMemo(() => {
    const channels: Record<string, { value: number; color: string }> = {
      'whatsapp': { value: 0, color: '#25D366' },
      'webchat': { value: 0, color: '#007bff' },
      'instagram': { value: 0, color: '#E1306C' },
      'facebook': { value: 0, color: '#1877F2' },
    };

    let total = 0;
    sessionVolume.forEach(row => {
      const channel = row._id.channel?.toLowerCase();
      if (channels[channel]) {
        channels[channel].value += row.count;
        total += row.count;
      }
    });

    return Object.entries(channels)
      .filter(([_, data]) => data.value > 0)
      .map(([name, data]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: total > 0 ? Math.round((data.value / total) * 100) : 0,
        color: data.color
      }));
  }, [sessionVolume]);

  const stats = useMemo(() => {
    const totalSessions = sessionVolume.reduce((acc, curr) => acc + curr.count, 0);
    const totalMessages = messageVolume.reduce((acc, curr) => acc + curr.count, 0);
    
    const botSessions = sessionVolume
      .filter(s => s._id.status === 'BOT')
      .reduce((acc, curr) => acc + curr.count, 0);
    
    const retentionRate = totalSessions > 0 ? (botSessions / totalSessions) * 100 : 0;

    const tmaSeconds = realTime?.avgResponseTimeSeconds || 0;
    const minutes = Math.floor(tmaSeconds / 60);
    const seconds = tmaSeconds % 60;
    const responseTimeFormatted = `${minutes}m ${seconds}s`;

    return {
      activeSessions: totalSessions, 
      totalMessages,
      retentionRate,
      responseTime: responseTimeFormatted,
      responseTimeSeconds: tmaSeconds,
      activeBot: realTime?.summary.bot || 0,
      activeHuman: realTime?.summary.human || 0,
      activeTotal: realTime?.summary.total || 0,
    };
  }, [sessionVolume, messageVolume, realTime]);

  return {
    loading,
    error,
    trafficData,
    channelData,
    stats,
    operators,
    refresh: fetchData
  };
}
