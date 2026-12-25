import React from 'react';
import { StyleSheet, View } from 'react-native';

interface ProgressBarProps {
  percent: number;
  color: string;
  trackColor: string;
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  color,
  trackColor,
  height = 8,
}) => {
  const widthPct = Math.max(0, Math.min(100, percent));
  return (
    <View style={[styles.track, { backgroundColor: trackColor, height, borderRadius: height / 2 }]}>
      <View
        style={[
          styles.fill,
          { width: `${widthPct}%`, backgroundColor: color, borderRadius: height / 2 },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: { height: '100%' },
});
