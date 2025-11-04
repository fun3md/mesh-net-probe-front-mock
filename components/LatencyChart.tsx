
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Measurement } from '../types';

interface LatencyChartProps {
    data: Measurement[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const time = new Date(label).toLocaleTimeString();
    const latency = payload[0].value;
    const color = latency >= 1000 ? 'text-red-400' : 'text-cyan-400';
    return (
      <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-md p-2 text-sm">
        <p className="label text-gray-400">{`${time}`}</p>
        <p className={`intro ${color}`}>{`Latency : ${latency === 2000 ? 'Timeout' : `${latency} ms`}`}</p>
      </div>
    );
  }

  return null;
};


const LatencyChart: React.FC<LatencyChartProps> = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                data={data}
                margin={{ top: 5, right: 20, left: -10, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                    dataKey="timestamp" 
                    tickFormatter={(unixTime) => new Date(unixTime).toLocaleTimeString()}
                    stroke="#9CA3AF"
                    fontSize={12}
                    tickLine={false}
                />
                <YAxis 
                    stroke="#9CA3AF" 
                    fontSize={12} 
                    tickLine={false} 
                    unit="ms" 
                    domain={[0, (dataMax: number) => Math.max(200, dataMax)]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{fontSize: "14px"}}/>
                <Line 
                    type="monotone" 
                    dataKey="latencyMs" 
                    name="Latency"
                    stroke="#22D3EE" 
                    strokeWidth={2} 
                    dot={false}
                    connectNulls={false}
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default LatencyChart;
