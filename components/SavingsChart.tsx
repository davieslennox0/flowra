import { View } from "react-native";
import { VictoryChart, VictoryLine, VictoryAxis, VictoryTheme } from "victory-native";

interface SavingsChartProps {
  data: { timestamp: number; balance: number }[];
}

export function SavingsChart({ data }: SavingsChartProps) {
  if (data.length < 2) {
    return <View className="h-40 items-center justify-center" />;
  }

  return (
    <VictoryChart theme={VictoryTheme.material} height={180} padding={{ top: 10, bottom: 30, left: 50, right: 10 }}>
      <VictoryAxis style={{ tickLabels: { fill: "#F8FAFC55", fontSize: 10 }, axis: { stroke: "#FFFFFF22" } }} />
      <VictoryAxis
        dependentAxis
        style={{ tickLabels: { fill: "#F8FAFC55", fontSize: 10 }, axis: { stroke: "#FFFFFF22" } }}
      />
      <VictoryLine
        data={data}
        x="timestamp"
        y="balance"
        style={{ data: { stroke: "#F59E0B", strokeWidth: 2 } }}
      />
    </VictoryChart>
  );
}
