import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Text as SvgText } from 'react-native-svg';

interface Props {
  percent: number;
  label: string;
  color: string;
  size?: number;
}

export function CircularGauge({ percent, label, color, size = 96 }: Props) {
  const sw = 9;
  const r = (size - sw) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (Math.min(percent, 100) / 100) * circumference;
  const mid = size / 2;

  return (
    <View>
      <Svg width={size} height={size}>
        <Circle cx={mid} cy={mid} r={r} stroke="#2C2C2E" strokeWidth={sw} fill="none" />
        <Circle
          cx={mid} cy={mid} r={r}
          stroke={color} strokeWidth={sw} fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${mid} ${mid})`}
        />
        <SvgText
          x={mid} y={mid - 5}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={size * 0.2}
          fontWeight="700"
        >
          {Math.round(percent)}%
        </SvgText>
        <SvgText
          x={mid} y={mid + 13}
          textAnchor="middle"
          fill="#8E8E93"
          fontSize={size * 0.135}
        >
          {label}
        </SvgText>
      </Svg>
    </View>
  );
}
